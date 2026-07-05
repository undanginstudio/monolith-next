import React from "react";
import { getCurrentUser } from "@/features/auth/actions/auth.actions";
import { redirect } from "next/navigation";
import SystemManagementClient from "./SystemManagementClient";

export default async function SystemManagementPage() {
  // Server-side Guardrail (RBAC Enforcement)
  const user = await getCurrentUser();
  if (!user || user.role !== "superadmin") {
    redirect("/unauthorized?from=system-management");
  }

  return <SystemManagementClient initialUser={user} />;
}
