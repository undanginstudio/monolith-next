import React from "react";
import { getCurrentUser } from "@/features/auth/actions/auth.actions";
import { redirect } from "next/navigation";
import TemplateCatalogManage from "@/features/system/components/TemplateCatalogManage";

export const metadata = {
  title: "Katalog Template | Undangin.studio",
};

export default async function TemplateCatalogPage() {
  const user = await getCurrentUser();
  
  // Guard: Accessible only to superadmin and admin roles
  if (!user || (user.role !== "superadmin" && user.role !== "admin")) {
    redirect("/unauthorized?from=templates");
  }

  return <TemplateCatalogManage />;
}
