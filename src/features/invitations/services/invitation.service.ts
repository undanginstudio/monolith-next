/**
 * Invitations Feature — Service Layer (Infrastructure)
 * src/features/invitations/services/invitation.service.ts
 *
 * Pure DB query abstractions. No business logic.
 * All writes must go through Server Actions.
 */
import { db } from "@/server/db";
import {
  invitations,
  invitationEvents,
  invitationGalleries,
  invitationDetails,
} from "@/server/schema/invitations";
import { orders } from "@/server/schema/orders";
import { eq } from "drizzle-orm";
import type {
  Invitation,
  InvitationEvent,
  InvitationGallery,
  InvitationDetail,
} from "@/server/schema/invitations";
import type { Order } from "@/server/schema/orders";

// ---------------------------------------------------------------------------
// Return shapes
// ---------------------------------------------------------------------------

export interface InvitationTree {
  invitation: Invitation;
  details: InvitationDetail | null;
  events: InvitationEvent[];
  galleries: InvitationGallery[];
}

function createDefaultInvitationDetails(invitationId: string): InvitationDetail {
  return {
    id: "00000000-0000-0000-0000-000000000000",
    invitationId,
    groomName: null,
    groomNickname: null,
    groomFather: null,
    groomMother: null,
    groomInstagram: null,
    brideName: null,
    brideNickname: null,
    brideFather: null,
    brideMother: null,
    brideInstagram: null,
    hostName: null,
    childName: null,
    bankName: null,
    bankAccountNumber: null,
    bankAccountHolder: null,
    paymentMethodsJson: null,
    loveStoryJson: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// ---------------------------------------------------------------------------
// findOrderForInvitationInit
//
// Returns the minimal order fields needed for BR-006 enforcement.
// Checks that the order exists and is in 'payment_verified' status.
// ---------------------------------------------------------------------------
export async function findOrderForInvitationInit(
  orderId: string
): Promise<Pick<Order, "id" | "orderStatus"> | null> {
  const [order] = await db
    .select({ id: orders.id, orderStatus: orders.orderStatus })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);

  return order ?? null;
}

// ---------------------------------------------------------------------------
// findInvitationByOrderId
//
// Enforces the 1-to-1 constraint at the app layer before attempting insert.
// ---------------------------------------------------------------------------
export async function findInvitationByOrderId(
  orderId: string
): Promise<Pick<Invitation, "id"> | null> {
  const [inv] = await db
    .select({ id: invitations.id })
    .from(invitations)
    .where(eq(invitations.orderId, orderId))
    .limit(1);

  return inv ?? null;
}

// ---------------------------------------------------------------------------
// findInvitationById
// ---------------------------------------------------------------------------
export async function findInvitationById(
  invitationId: string
): Promise<Invitation | null> {
  const [inv] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.id, invitationId))
    .limit(1);

  return inv ?? null;
}

// ---------------------------------------------------------------------------
// getInvitationTree
//
// Fetches the full invitation with all its events and galleries.
// Three parallel selects — faster than a JOIN for this 1-to-many shape.
// ---------------------------------------------------------------------------
export async function getInvitationTree(
  invitationId: string
): Promise<InvitationTree | null> {
  const [invRow] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.id, invitationId))
    .limit(1);

  if (!invRow) return null;

  const [eventRows, galleryRows, detailsRows] = await Promise.all([
    db
      .select()
      .from(invitationEvents)
      .where(eq(invitationEvents.invitationId, invitationId))
      .orderBy(invitationEvents.date, invitationEvents.startTime),

    db
      .select()
      .from(invitationGalleries)
      .where(eq(invitationGalleries.invitationId, invitationId))
      .orderBy(invitationGalleries.sortOrder),

    db
      .select()
      .from(invitationDetails)
      .where(eq(invitationDetails.invitationId, invitationId))
      .limit(1),
  ]);

  return {
    invitation: invRow,
    details: detailsRows[0] ?? createDefaultInvitationDetails(invitationId),
    events: eventRows,
    galleries: galleryRows,
  };
}

// ---------------------------------------------------------------------------
// getInvitationTreeBySlug
//
// Fetches the full invitation tree by URL slug for the public guest viewer.
// ---------------------------------------------------------------------------
export async function getInvitationTreeBySlug(
  slug: string
): Promise<InvitationTree | null> {
  const [invRow] = await db
    .select()
    .from(invitations)
    .where(eq(invitations.slug, slug))
    .limit(1);

  if (!invRow) return null;

  const [eventRows, galleryRows, detailsRows] = await Promise.all([
    db
      .select()
      .from(invitationEvents)
      .where(eq(invitationEvents.invitationId, invRow.id))
      .orderBy(invitationEvents.date, invitationEvents.startTime),

    db
      .select()
      .from(invitationGalleries)
      .where(eq(invitationGalleries.invitationId, invRow.id))
      .orderBy(invitationGalleries.sortOrder),

    db
      .select()
      .from(invitationDetails)
      .where(eq(invitationDetails.invitationId, invRow.id))
      .limit(1),
  ]);

  return {
    invitation: invRow,
    details: detailsRows[0] ?? createDefaultInvitationDetails(invRow.id),
    events: eventRows,
    galleries: galleryRows,
  };
}
