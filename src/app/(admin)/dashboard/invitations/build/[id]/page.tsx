import React from "react";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/features/system/components/lib/session";
import { getInvitationDetailsAction } from "@/features/invitations/actions/wizard.actions";
import { WizardBuilder } from "@/features/invitations/components/WizardBuilder";
import { Text, Group, Badge } from "@mantine/core";
import { Wand2 } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  return {
    title: `Wizard Builder — Undangin.studio`,
    description: `Edit konten undangan #${id}`,
  };
}

export default async function InvitationBuildPage({ params }: PageProps) {
  const { id } = await params;

  const session = await getSession();
  if (!session) redirect("/login");

  // Fetch the full invitation tree to pre-populate the wizard
  const result = await getInvitationDetailsAction(id);

  // Hard 404 if the invitation doesn't exist
  if (!result.success) {
    notFound();
  }

  const invitation = result.data;

  return (
    <div className="w-full py-6 space-y-6">
      {/* ── Wizard Component ── */}
      <WizardBuilder invitationId={id} initialData={invitation} />
    </div>
  );
}
