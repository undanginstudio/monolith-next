import React from "react";
import { getCurrentUser } from "@/features/auth/actions/auth.actions";
import { notFound } from "next/navigation";
import SystemManagementClient from "./SystemManagementClient";

export default async function SystemManagementPage() {
  // Server-side Guardrail (RBAC Enforcement)
  const user = await getCurrentUser();
  if (!user || user.role !== "superadmin") {
    notFound();
  }

  return <SystemManagementClient initialUser={user} />;
}
