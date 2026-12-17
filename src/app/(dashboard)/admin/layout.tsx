"use client";

import type { ReactNode } from "react";
import DashboardGuard from "@/components/dashboard/common/DashboardGuard";
import DashboardShell from "@/components/dashboard/common/DashboardShell";
import { adminNavigation } from "@/constants/dashboardNavigation";

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardGuard allowedRole="ADMIN">
      <DashboardShell
        navigation={adminNavigation}
        dashboardPath="/admin"
        panelName="Super Admin"
      >
        {children}
      </DashboardShell>
    </DashboardGuard>
  );
}
