import type { LucideIcon } from "lucide-react";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface DashboardNavGroup {
  title: string;
  items: DashboardNavItem[];
}

export interface DashboardStat {
  label: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  color: "emerald" | "blue" | "amber" | "purple";
  href?: string;
}

export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "OFFERED"
  | "REJECTED"
  | "WITHDRAWN";

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  employerName: string;
  appliedAt: string;
  status: ApplicationStatus;
}