import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { requireDashboardRole } from "@/lib/auth-guard";

export default async function StoreManagerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireDashboardRole(
    "STORE_MANAGER",
    "/dashboard/store-manager"
  );

  return (
    <DashboardLayout
      user={{ name: user.name, email: user.email, image: user.image }}
      role={user.role}
    >
      {children}
    </DashboardLayout>
  );
}
