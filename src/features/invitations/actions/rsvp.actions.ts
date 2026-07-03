"use server";

import { db } from "@/server/db";
import { rsvpAndWishes } from "@/server/schema/invitations";
import { RsvpSubmissionSchema, type RsvpSubmissionInput } from "../validation";
import { revalidatePath } from "next/cache";

export async function submitRsvpAction(
  invitationId: string,
  data: RsvpSubmissionInput
) {
  // Validate input
  const parsed = RsvpSubmissionSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      error: "Data RSVP tidak valid",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await db.insert(rsvpAndWishes).values({
      invitationId,
      name: parsed.data.name,
      isAttending: parsed.data.isAttending,
      totalGuestsBringing: parsed.data.totalGuestsBringing,
      wishesText: parsed.data.wishesText,
    });

    // Revalidate the guest page to show the new wish (if we display them)
    // Note: We don't have the slug here, but Next.js tag-based revalidation
    // or just revalidating the layout could work. For now, we return success.
    return { success: true };
  } catch (err: any) {
    console.error("[submitRsvpAction]", err);
    return { success: false, error: "Terjadi kesalahan sistem saat menyimpan RSVP." };
  }
}
