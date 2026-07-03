import React from "react";
import { notFound } from "next/navigation";
import { getInvitationTreeBySlug } from "@/features/invitations/services/invitation.service";
import { getTemplateComponent } from "@/features/invitations/templates";

// Next.js ISR Config: Revalidate this page in the background every 60 seconds
// This satisfies NFR-004 to prevent DB hammering under high traffic.
export const revalidate = 60;

interface GuestPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: GuestPageProps) {
  const { slug } = await params;
  const tree = await getInvitationTreeBySlug(slug);

  if (!tree) {
    return {
      title: "Undangan Tidak Ditemukan",
    };
  }

  return {
    title: tree.invitation.title,
    description: "Merupakan suatu kehormatan apabila Anda berkenan hadir.",
  };
}

export default async function GuestInvitationPage({ params }: GuestPageProps) {
  const { slug } = await params;

  // 1. Fetch the full data graph bypassing RBAC (since this is public)
  const tree = await getInvitationTreeBySlug(slug);

  if (!tree) {
    notFound();
  }

  // 1b. BR-009 Security Gatehouse: Restrict access if not published
  if (!tree.invitation.isPublished) {
    notFound();
  }

  // 2. Resolve template component (Fallback to W-BASIC-01 if unspecified)
  // In a full schema we would read `tree.invitation.templateCode`, here we default.
  const templateCode = "W-BASIC-01"; 
  const TemplateComponent = getTemplateComponent(templateCode);

  // 3. Render the specific dynamic template wrapper
  return <TemplateComponent data={tree} />;
}
