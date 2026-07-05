import React from "react";
import { getCurrentUser } from "@/features/auth/actions/auth.actions";
import { redirect } from "next/navigation";
import PaymentsLogManage from "@/features/system/components/PaymentsLogManage";

export const metadata = {
  title: "Log Pembayaran | Undangin.studio",
};

export default async function PaymentsLogPage() {
  const user = await getCurrentUser();
  
  // Guard: Accessible only to superadmin and admin roles
  if (!user || (user.role !== "superadmin" && user.role !== "admin")) {
    redirect("/unauthorized?from=payments");
  }

  return <PaymentsLogManage />;
}
