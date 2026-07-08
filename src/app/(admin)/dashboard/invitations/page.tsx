import React from "react";
import { getSession } from "@/features/system/components/lib/session";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { invitations } from "@/server/schema/invitations";
import { orders } from "@/server/schema/orders";
import { eq, desc } from "drizzle-orm";
import {
  InvitationListClient,
  type InvitationListItem,
} from "@/features/invitations/components/InvitationListClient";
import { Text, Title, Group } from "@mantine/core";
import { Wand2 } from "lucide-react";

export const metadata = {
  title: "Daftar Undangan — Undangin.studio",
  description: "Manajemen daftar undangan klien",
};

export default async function InvitationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  // Only allow roles that can manage invitations
  // Superadmin and admin have produce:invitations permission implicitly via their role.
  // Finance can't see this unless they have permission, but for now we just filter on the client
  // or they'll get blocked at the server action level.

  // Fetch all invitations joined with orders to get clientName
  const allInvitations = await db
    .select({
      id: invitations.id,
      slug: invitations.slug,
      title: invitations.title,
      isPublished: invitations.isPublished,
      clientName: orders.clientName,
    })
    .from(invitations)
    .innerJoin(orders, eq(invitations.orderId, orders.id))
    // We order by newest invitations first based on some timestamp if we had it on invitations,
    // but we can sort by order creation date or just by ID since it's a UUID (not sequential).
    // Let's sort by slug as a fallback or publishedAt.
    .orderBy(desc(invitations.isPublished));

  return (
    <div className="w-full space-x-8">
      {/* ── Page Header ── */}
      {/* <div className="flex flex-col gap-1">
        <Group gap="sm" mb={4}>
          <Wand2 size={28} className="text-[#7A8F81]" strokeWidth={2.5} />
          <Title order={1} className="text-3xl font-extrabold text-[#1E2522] dark:text-[#F4F7F5] tracking-tight">
            Daftar Undangan
          </Title>
        </Group>
        <Text size="md" className="text-secondary max-w-2xl">
          Kelola semua undangan digital klien Anda. Gunakan opsi pada menu pesanan untuk membuat undangan baru.
        </Text>
      </div> */}

      {/* ── Client Component Data Table ── */}
      <InvitationListClient
        invitations={allInvitations}
        userRole={session.role}
      />
    </div>
  );
}
