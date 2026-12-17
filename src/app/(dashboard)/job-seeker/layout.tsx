"use client";

import type { ReactNode } from "react";

import DashboardGuard from "@/components/dashboard/common/DashboardGuard";
import DashboardShell from "@/components/dashboard/common/DashboardShell";
import { jobSeekerNavigation } from "@/constants/dashboardNavigation";

export default function JobSeekerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <DashboardGuard allowedRole="JOB_SEEKER">
      <DashboardShell
        navigation={jobSeekerNavigation}
        dashboardPath="/job-seeker"
        panelName="Job Seeker"
      >
        {children}
      </DashboardShell>
    </DashboardGuard>
  );
}