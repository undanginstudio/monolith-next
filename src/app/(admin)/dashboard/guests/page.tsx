import React from "react";
import { getCurrentUser } from "@/features/auth/actions/auth.actions";
import { redirect } from "next/navigation";
import WaBlastManage from "@/features/system/components/WaBlastManage";

export const metadata = {
  title: "Guest & WA Blast | Undangin.studio",
};

export default async function GuestWaBlastPage() {
  const user = await getCurrentUser();
  
  // Guard: Accessible only to superadmin and admin roles
  if (!user || (user.role !== "superadmin" && user.role !== "admin")) {
    redirect("/unauthorized?from=guests");
  }

  return <WaBlastManage />;
}
