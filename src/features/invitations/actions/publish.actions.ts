"use server";

import { db } from "@/server/db";
import { invitations } from "@/server/schema/invitations";
import { orders } from "@/server/schema/orders";
import { eq } from "drizzle-orm";
import { assertPermission, PERMISSIONS } from "@/features/auth/rbac";
import { revalidatePath } from "next/cache";

export async function publishInvitationAction(invitationId: string) {
  // 1. RBAC Guard: Only production admins can publish
  await assertPermission(PERMISSIONS.PRODUCE_INVITATIONS);
  
  if (!invitationId || !/^[0-9a-f-]{36}$/.test(invitationId)) {
    return { success: false, error: "Invitation ID tidak valid." };
  }

  try {
    await db.transaction(async (tx) => {
      // Find the invitation to get the parent order ID
      const [inv] = await tx
        .select({ orderId: invitations.orderId })
        .from(invitations)
        .where(eq(invitations.id, invitationId))
        .limit(1);

      if (!inv) {
        throw new Error("Undangan tidak ditemukan.");
      }

      // BR-009 / BR-012: Update invitation status to published
      await tx
        .update(invitations)
        .set({ isPublished: true, publishedAt: new Date() })
        .where(eq(invitations.id, invitationId));

      // BR-013: Update parent order status to 'completed' (which acts as 'Published' in our schema)
      await tx
        .update(orders)
        .set({ orderStatus: "completed", updatedAt: new Date() })
        .where(eq(orders.id, inv.orderId));
    });

    // Invalidate the list caches to reflect the UI changes
    revalidatePath("/dashboard/invitations");
    revalidatePath("/dashboard/orders");

    return { success: true };
  } catch (err: any) {
    console.error("[publishInvitationAction]", err);
    return { success: false, error: err.message || "Gagal mempublikasikan undangan." };
  }
}

export async function unpublishInvitationAction(invitationId: string) {
  // 1. RBAC Guard: Only production admins can unpublish
  await assertPermission(PERMISSIONS.PRODUCE_INVITATIONS);
  
  if (!invitationId || !/^[0-9a-f-]{36}$/.test(invitationId)) {
    return { success: false, error: "Invitation ID tidak valid." };
  }

  try {
    await db.transaction(async (tx) => {
      // Find the invitation to get the parent order ID
      const [inv] = await tx
        .select({ orderId: invitations.orderId })
        .from(invitations)
        .where(eq(invitations.id, invitationId))
        .limit(1);

      if (!inv) {
        throw new Error("Undangan tidak ditemukan.");
      }

      // Update invitation status to unpublished
      await tx
        .update(invitations)
        .set({ isPublished: false, publishedAt: null })
        .where(eq(invitations.id, invitationId));

      // Revert parent order status to 'payment_verified'
      await tx
        .update(orders)
        .set({ orderStatus: "payment_verified", updatedAt: new Date() })
        .where(eq(orders.id, inv.orderId));
    });

    // Invalidate the list caches to reflect the UI changes
    revalidatePath("/dashboard/invitations");
    revalidatePath("/dashboard/orders");

    return { success: true };
  } catch (err: any) {
    console.error("[unpublishInvitationAction]", err);
    return { success: false, error: err.message || "Gagal membatalkan publikasi undangan." };
  }
}
