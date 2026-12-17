"use client";

import type { ReactNode } from "react";
import DashboardGuard from "@/components/dashboard/common/DashboardGuard";
import DashboardShell from "@/components/dashboard/common/DashboardShell";
import { employerNavigation } from "@/constants/dashboardNavigation";

export default function EmployerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardGuard allowedRole="EMPLOYER">
      <DashboardShell
        navigation={employerNavigation}
        dashboardPath="/employer"
        panelName="Employer Portal"
      >
        {children}
      </DashboardShell>
    </DashboardGuard>
  );
}
