import React from "react";
import { notFound } from "next/navigation";
import { getInvitationTreeBySlug } from "@/features/invitations/services/invitation.service";
import { getTemplateComponent } from "@/features/invitations/templates";

// 0. Force dynamic rendering to ensure Admins always see their latest edits instantly.
// We explicitly disable ISR (revalidate) for the preview layer.
export const dynamic = "force-dynamic";

interface PreviewPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PreviewInvitationPage({ params }: PreviewPageProps) {
  const { slug } = await params;

  // 1. Fetch the raw data tree, completely bypassing the isPublished gatehouse
  const tree = await getInvitationTreeBySlug(slug);

  if (!tree) {
    notFound();
  }

  // Resolve template component (Fallback to W-BASIC-01 if unspecified)
  const templateCode = "W-BASIC-01"; 
  const TemplateComponent = getTemplateComponent(templateCode);

  // 2. Render the exact same WBasic01 template but injected with a visual HUD
  return (
    <>
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[999] bg-[#1E2522] text-white px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider shadow-2xl flex items-center gap-3 backdrop-blur-md border border-white/20 pointer-events-none">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
        </span>
        PREVIEW MODE (DRAFT)
      </div>
      
      {/* Re-use the exact same template registry output */}
      <TemplateComponent data={tree} />
    </>
  );
}
