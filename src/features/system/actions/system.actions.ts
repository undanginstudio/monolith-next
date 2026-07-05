"use server";

import { db } from "@/server/db";
import { users } from "@/server/schema/auth";
import { templates } from "@/server/schema/templates";
import { orders, payments } from "@/server/schema/orders";
import {
  invitations,
  guests,
  physicalInvitationDetails,
} from "@/server/schema/invitations";
import { eq, and, desc } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { assertPermission } from "@/features/auth/rbac";
import { getCurrentUser } from "@/features/auth/actions/auth.actions";
import { PERMISSIONS } from "@/features/auth/rbac";
import { triggerInvitationBlastAction } from "@/features/guests/actions/blast";

// ─────────────────────────────────────────────────────────────────────────────
// 1. STAFF / USER PORTAL ACTIONS (Requires MANAGE_USERS)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchSystemUsersAction() {
  await assertPermission(PERMISSIONS.MANAGE_USERS);
  try {
    const list = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));
    return { success: true, data: list };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil daftar staf.",
    };
  }
}

export async function createSystemUserAction(payload: {
  name: string;
  email: string;
  role: "superadmin" | "admin" | "finance";
  isActive: boolean;
  passwordHash: string; // Plain password passed from client for hashing
}) {
  await assertPermission(PERMISSIONS.MANAGE_USERS);
  try {
    const hashed = await bcrypt.hash(payload.passwordHash, 12);
    const [inserted] = await db
      .insert(users)
      .values({
        name: payload.name,
        email: payload.email,
        role: payload.role,
        isActive: payload.isActive,
        passwordHash: hashed,
      })
      .returning();

    return { success: true, data: inserted };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal membuat akun staf baru.",
    };
  }
}

export async function updateSystemUserAction(
  userId: string,
  payload: {
    name: string;
    email: string;
    role: "superadmin" | "admin" | "finance";
    isActive: boolean;
    password?: string; // Optional password reset
  },
) {
  await assertPermission(PERMISSIONS.MANAGE_USERS);
  try {
    const updateData: any = {
      name: payload.name,
      email: payload.email,
      role: payload.role,
      isActive: payload.isActive,
      updatedAt: new Date(),
    };

    if (payload.password && payload.password.trim() !== "") {
      updateData.passwordHash = await bcrypt.hash(payload.password, 12);
    }

    const [updated] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();

    return { success: true, data: updated };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memperbarui data staf.",
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. TEMPLATE CATALOG ACTIONS (Requires MANAGE_TEMPLATES)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchTemplatesCatalogAction() {
  await assertPermission(PERMISSIONS.MANAGE_TEMPLATES);
  try {
    const list = await db
      .select()
      .from(templates)
      .orderBy(desc(templates.createdAt));
    return { success: true, data: list };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil katalog template.",
    };
  }
}

export async function createTemplateAction(payload: {
  templateCode: string;
  name: string;
  category: "basic" | "premium";
  eventType: "wedding" | "engagement" | "khitan" | "aqiqah";
  thumbnailUrl: string;
  isActive: boolean;
}) {
  await assertPermission(PERMISSIONS.MANAGE_TEMPLATES);
  try {
    const [inserted] = await db.insert(templates).values(payload).returning();
    return { success: true, data: inserted };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal membuat template baru.",
    };
  }
}

export async function updateTemplateAction(
  id: string,
  payload: {
    templateCode: string;
    name: string;
    category: "basic" | "premium";
    eventType: "wedding" | "engagement" | "khitan" | "aqiqah";
    thumbnailUrl: string;
    isActive: boolean;
  }
) {
  await assertPermission(PERMISSIONS.MANAGE_TEMPLATES);
  try {
    const [updated] = await db
      .update(templates)
      .set(payload)
      .where(eq(templates.id, id))
      .returning();
    if (!updated) {
      return { success: false, error: "Template tidak ditemukan." };
    }
    return { success: true, data: updated };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memperbarui template.",
    };
  }
}

export async function toggleTemplateStatusAction(id: string, isActive: boolean) {
  await assertPermission(PERMISSIONS.MANAGE_TEMPLATES);
  try {
    const [updated] = await db
      .update(templates)
      .set({ isActive })
      .where(eq(templates.id, id))
      .returning();
    if (!updated) {
      return { success: false, error: "Template tidak ditemukan." };
    }
    return { success: true, data: updated };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengubah status template.",
    };
  }
}


export async function seedDefaultTemplatesAction() {
  await assertPermission(PERMISSIONS.MANAGE_TEMPLATES);
  try {
    const defaults: {
      templateCode: string;
      name: string;
      category: "basic" | "premium";
      eventType: "wedding" | "engagement" | "khitan" | "aqiqah";
      thumbnailUrl: string;
    }[] = [
      {
        templateCode: "W-BASIC-01",
        name: "Symphony of Love",
        category: "basic",
        eventType: "wedding",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1519741497674-611481863552?w=500",
      },
      {
        templateCode: "W-PREMIUM-01",
        name: "Royal Sage Elegance",
        category: "premium",
        eventType: "wedding",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=500",
      },
      {
        templateCode: "W-BASIC-02",
        name: "Floral Garden Pastel",
        category: "basic",
        eventType: "wedding",
        thumbnailUrl:
          "/assets/images/Floral 1/Komposisi bunga pastel yang elegan.png",
      },
      {
        templateCode: "E-BASIC-01",
        name: "Blossom Lamaran",
        category: "basic",
        eventType: "engagement",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=500",
      },
      {
        templateCode: "K-PREMIUM-01",
        name: "Syukuran Khitanan Modern",
        category: "premium",
        eventType: "khitan",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=500",
      },
    ];

    const seeded: any[] = [];
    for (const item of defaults) {
      // Check duplicate
      const [existing] = await db
        .select()
        .from(templates)
        .where(eq(templates.templateCode, item.templateCode))
        .limit(1);

      if (!existing) {
        const [ins] = await db.insert(templates).values(item).returning();
        seeded.push(ins);
      }
    }

    return { success: true, count: seeded.length, data: seeded };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal seeding template default.",
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. PHYSICAL PRODUCTION ACTIONS (Requires MANAGE_ORDERS)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchPhysicalOrdersAction() {
  await assertPermission(PERMISSIONS.MANAGE_ORDERS);
  try {
    const list = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        clientName: orders.clientName,
        clientWhatsapp: orders.clientWhatsapp,
        totalPrice: orders.totalPrice,
        orderStatus: orders.orderStatus,
        createdAt: orders.createdAt,
        // Physical Details
        physicalDetailId: physicalInvitationDetails.id,
        totalQuantity: physicalInvitationDetails.totalQuantity,
        shippingAddress: physicalInvitationDetails.shippingAddress,
        vendorStatus: physicalInvitationDetails.vendorStatus,
        trackingNumber: physicalInvitationDetails.trackingNumber,
      })
      .from(orders)
      .innerJoin(
        physicalInvitationDetails,
        eq(orders.id, physicalInvitationDetails.orderId),
      )
      .orderBy(desc(orders.createdAt));

    return { success: true, data: list };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil antrean cetak fisik.",
    };
  }
}

export async function updatePhysicalProductionStatusAction(
  physicalDetailId: string,
  payload: {
    vendorStatus: "desain" | "cetak" | "finishing" | "dikirim";
    trackingNumber: string;
  },
) {
  await assertPermission(PERMISSIONS.MANAGE_ORDERS);
  try {
    const [updated] = await db
      .update(physicalInvitationDetails)
      .set({
        vendorStatus: payload.vendorStatus,
        trackingNumber: payload.trackingNumber,
      })
      .where(eq(physicalInvitationDetails.id, physicalDetailId))
      .returning();

    return { success: true, data: updated };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memperbarui status produksi cetak.",
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. WA BLAST SIMULATION ACTIONS (Requires DISTRIBUTE_BLAST)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchWaBlastSimDataAction() {
  await assertPermission(PERMISSIONS.DISTRIBUTE_BLAST);
  try {
    // Total count of guests and group by status
    const allGuests = await db.select().from(guests);
    const stats = {
      total: allGuests.length,
      pending: allGuests.filter((g) => g.whatsappBlastStatus === "pending")
        .length,
      sent: allGuests.filter((g) => g.whatsappBlastStatus === "sent").length,
      failed: allGuests.filter((g) => g.whatsappBlastStatus === "failed")
        .length,
    };
    return { success: true, data: stats };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil data antrean WA.",
    };
  }
}

export async function triggerWaBlastSimulationAction() {
  await assertPermission(PERMISSIONS.DISTRIBUTE_BLAST);
  try {
    // Select all guests who are still pending
    const pendingGuests = await db
      .select()
      .from(guests)
      .where(eq(guests.whatsappBlastStatus, "pending"));

    if (pendingGuests.length === 0) {
      return {
        success: true,
        message: "Tidak ada antrean pending WA Blast yang perlu diproses.",
      };
    }

    let successCount = 0;
    let failedCount = 0;

    for (const guestItem of pendingGuests) {
      // Simulate random success rate of 90%
      const isSuccess = Math.random() > 0.1;
      const newStatus = isSuccess ? "sent" : "failed";

      await db
        .update(guests)
        .set({
          whatsappBlastStatus: newStatus,
          sentAt: new Date(),
        })
        .where(eq(guests.id, guestItem.id));

      if (isSuccess) successCount++;
      else failedCount++;
    }

    return {
      success: true,
      message: `Simulasi selesai. Berhasil: ${successCount}, Gagal: ${failedCount}.`,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal menjalankan simulasi WA Blast.",
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. FINANCIAL / PAYMENT ACTIONS (Requires VERIFY_PAYMENTS)
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchPaymentsLogAction() {
  await assertPermission(PERMISSIONS.VERIFY_PAYMENTS);
  try {
    const list = await db
      .select({
        id: payments.id,
        bankDestination: payments.bankDestination,
        senderName: payments.senderName,
        amountPaid: payments.amountPaid,
        receiptImageUrl: payments.receiptImageUrl,
        verifiedAt: payments.verifiedAt,
        // Order Info
        orderId: orders.id,
        orderNumber: orders.orderNumber,
        clientName: orders.clientName,
        totalPrice: orders.totalPrice,
        orderStatus: orders.orderStatus,
      })
      .from(payments)
      .innerJoin(orders, eq(payments.orderId, orders.id))
      .orderBy(desc(payments.verifiedAt));

    return { success: true, data: list };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil log keuangan.",
    };
  }
}

export async function verifyPaymentAction(paymentId: string, orderId: string) {
  await assertPermission(PERMISSIONS.VERIFY_PAYMENTS);
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { success: false, error: "Akun Super Admin tidak terotentikasi." };
  }

  try {
    // 1. Update Payment status
    await db
      .update(payments)
      .set({
        verifiedBy: currentUser.id,
        verifiedAt: new Date(),
      })
      .where(eq(payments.id, paymentId));

    // 2. Update Order status to payment_verified
    await db
      .update(orders)
      .set({
        orderStatus: "payment_verified",
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId));

    return {
      success: true,
      message: "Pembayaran berhasil diverifikasi secara manual.",
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memverifikasi pembayaran.",
    };
  }
}

export async function seedSimulationGuestsAction() {
  await assertPermission(PERMISSIONS.DISTRIBUTE_BLAST);
  try {
    // Find the first published invitation
    const [publishedInv] = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(eq(invitations.isPublished, true))
      .limit(1);

    if (!publishedInv) {
      return {
        success: false,
        error:
          "Tidak ada undangan dengan status PUBLISHED ditemukan di database. Pastikan Anda melakukan publish undangan terlebih dahulu.",
      };
    }

    const dummyGuests = [
      {
        guestName: "Umar (Client Test)",
        guestWhatsapp: "6281234567890",
        guestSlug: "umar-test",
      },
      {
        guestName: "Cindy (Client Test)",
        guestWhatsapp: "6289876543210",
        guestSlug: "cindy-test",
      },
      {
        guestName: "Budi Santoso",
        guestWhatsapp: "6285555555555",
        guestSlug: "budi-s",
      },
      {
        guestName: "Siti Rahma",
        guestWhatsapp: "6289999999999",
        guestSlug: "siti-r",
      },
      {
        guestName: "Joko Widodo",
        guestWhatsapp: "6281111111111",
        guestSlug: "joko-w",
      },
    ];

    const inserted: any[] = [];
    for (const g of dummyGuests) {
      // Check duplicate
      const [existing] = await db
        .select()
        .from(guests)
        .where(
          and(
            eq(guests.invitationId, publishedInv.id),
            eq(guests.guestSlug, g.guestSlug),
          ),
        )
        .limit(1);

      if (!existing) {
        const [ins] = await db
          .insert(guests)
          .values({
            invitationId: publishedInv.id,
            guestName: g.guestName,
            guestWhatsapp: g.guestWhatsapp,
            guestSlug: g.guestSlug,
            whatsappBlastStatus: "pending",
          })
          .returning();
        inserted.push(ins);
      } else {
        // Reset status back to pending if they already exist so they can be re-tested!
        await db
          .update(guests)
          .set({
            whatsappBlastStatus: "pending",
            sentAt: null,
          })
          .where(eq(guests.id, existing.id));
        inserted.push(existing);
      }
    }

    return {
      success: true,
      count: inserted.length,
      message: `Sukses menyetel ulang ${inserted.length} tamu simulasi ke status pending.`,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal melakukan seeding tamu.",
    };
  }
}

export async function triggerRealWorkflowBlastAction() {
  await assertPermission(PERMISSIONS.DISTRIBUTE_BLAST);
  try {
    // 1. Get first published invitation
    const [publishedInv] = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(eq(invitations.isPublished, true))
      .limit(1);

    if (!publishedInv) {
      return {
        success: false,
        error:
          "Tidak ada undangan dengan status PUBLISHED ditemukan. Pastikan Anda melakukan publish undangan Umar terlebih dahulu.",
      };
    }

    // 2. Get all pending guests for this invitation
    const pendingGuests = await db
      .select({ id: guests.id })
      .from(guests)
      .where(
        and(
          eq(guests.invitationId, publishedInv.id),
          eq(guests.whatsappBlastStatus, "pending"),
        ),
      );

    if (pendingGuests.length === 0) {
      return {
        success: false,
        error:
          "Tidak ada antrean pending tamu untuk di-blast. Silakan klik 'Seed Tamu Simulasi' terlebih dahulu.",
      };
    }

    const guestIds = pendingGuests.map((g) => g.id);

    // 3. Trigger the real Upstash Workflow!
    const res = await triggerInvitationBlastAction(publishedInv.id, guestIds);
    if (res.success) {
      return {
        success: true,
        message:
          "Sukses memicu Upstash Workflow! Silakan periksa dashboard QStash Anda.",
      };
    } else {
      return { success: false, error: res.error };
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memicu real workflow.",
    };
  }
}
