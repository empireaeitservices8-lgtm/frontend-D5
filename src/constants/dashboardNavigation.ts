
import {
  LayoutDashboard,
  UserRound,
  Search,
  ClipboardList,
  Bookmark,
  Mail,
  FileText,
  ShieldCheck,
  UsersRound,
  GraduationCap,
  MessageSquare,
  CreditCard,
  Settings,
  Bell,
  CircleHelp,
  Building2,
  PlusCircle,
  BriefcaseBusiness,
  UserCheck,
  CalendarClock,
  BarChart3,
  Newspaper,
  Tags,
  Receipt,
  FileSpreadsheet,
  Sliders,
  History,
  MessageSquareMore,
  FolderCog,
} from "lucide-react";

import type { DashboardNavGroup } from "@/types/dashboard";

export const jobSeekerNavigation: DashboardNavGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        label: "Overview",
        href: "/job-seeker",
        icon: LayoutDashboard,
      },
      {
        label: "My Profile",
        href: "/job-seeker/profile",
        icon: UserRound,
      },
      {
        label: "Find Jobs",
        href: "/job-seeker/jobs",
        icon: Search,
      },
      {
        label: "My Applications",
        href: "/job-seeker/applications",
        icon: ClipboardList,
      },
      {
        label: "Saved Jobs",
        href: "/job-seeker/saved-jobs",
        icon: Bookmark,
      },
      {
        label: "Job Invitations",
        href: "/job-seeker/invitations",
        icon: Mail,
      },
    ],
  },
  {
    title: "Professional Growth",
    items: [
      {
        label: "My Resume",
        href: "/job-seeker/resume",
        icon: FileText,
      },
      {
        label: "Credential Verification",
        href: "/job-seeker/verification",
        icon: ShieldCheck,
      },
      {
        label: "My Network",
        href: "/job-seeker/network",
        icon: UsersRound,
      },
      {
        label: "Events & Courses",
        href: "/job-seeker/events",
        icon: GraduationCap,
      },
      {
        label: "Healthcare News",
        href: "/job-seeker/news",
        icon: Newspaper,
      },
      {
        label: "Messages",
        href: "/job-seeker/messages",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        label: "Notifications",
        href: "/job-seeker/notifications",
        icon: Bell,
      },
      {
        label: "Membership",
        href: "/job-seeker/membership",
        icon: CreditCard,
      },
      {
        label: "Settings",
        href: "/job-seeker/settings",
        icon: Settings,
      },
      {
        label: "Help & Support",
        href: "/help",
        icon: CircleHelp,
      },
    ],
  },
];

export const employerNavigation: DashboardNavGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        label: "Overview",
        href: "/employer",
        icon: LayoutDashboard,
      },
      {
        label: "Organization Profile",
        href: "/employer/profile",
        icon: Building2,
      },
      {
        label: "Post a Job",
        href: "/employer/post-job",
        icon: PlusCircle,
      },
      {
        label: "Manage Jobs",
        href: "/employer/jobs",
        icon: BriefcaseBusiness,
      },
      {
        label: "Applications",
        href: "/employer/applications",
        icon: ClipboardList,
      },
      {
        label: "Candidate Management",
        href: "/employer/candidates",
        icon: UserCheck,
      },
      {
        label: "Interview Management",
        href: "/employer/interviews",
        icon: CalendarClock,
      },
      {
        label: "Talent Search",
        href: "/employer/talent",
        icon: Search,
      },
      {
        label: "Job Invitations",
        href: "/employer/invitations",
        icon: Mail,
      },
      {
        label: "Saved Candidates",
        href: "/employer/saved-candidates",
        icon: Bookmark,
      },
      {
        label: "Host Events & Courses",
        href: "/employer/events",
        icon: GraduationCap,
      },
      {
        label: "Healthcare News",
        href: "/employer/news",
        icon: Newspaper,
      },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        label: "Messages",
        href: "/employer/messages",
        icon: MessageSquare,
      },
      {
        label: "Notifications",
        href: "/employer/notifications",
        icon: Bell,
      },
    ],
  },
  {
    title: "Business & Account",
    items: [
      {
        label: "Recruitment Analytics",
        href: "/employer/analytics",
        icon: BarChart3,
      },
      {
        label: "Membership & Billing",
        href: "/employer/membership",
        icon: CreditCard,
      },
      {
        label: "Organization Verification",
        href: "/employer/verification",
        icon: ShieldCheck,
      },
      {
        label: "Settings",
        href: "/employer/settings",
        icon: Settings,
      },
      {
        label: "Help & Support",
        href: "/help",
        icon: CircleHelp,
      },
    ],
  },
];

export const adminNavigation: DashboardNavGroup[] = [
  {
    title: "Overview & Users",
    items: [
      {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
      },
      {
        label: "Job Seekers",
        href: "/admin/job-seekers",
        icon: UsersRound,
      },
      {
        label: "Employers",
        href: "/admin/employers",
        icon: Building2,
      },
      {
        label: "Jobs",
        href: "/admin/jobs",
        icon: BriefcaseBusiness,
      },
      {
        label: "Applications",
        href: "/admin/applications",
        icon: ClipboardList,
      },
    ],
  },
  {
    title: "Verification & Content",
    items: [
      {
        label: "Credential Verification",
        href: "/admin/credential-verification",
        icon: ShieldCheck,
      },
      {
        label: "Employer Verification",
        href: "/admin/employer-verification",
        icon: UserCheck,
      },
      {
        label: "Specialties & Categories",
        href: "/admin/categories",
        icon: Tags,
      },
      {
        label: "Events",
        href: "/admin/events",
        icon: CalendarClock,
      },
      {
        label: "Courses",
        href: "/admin/courses",
        icon: GraduationCap,
      },
      {
        label: "News & Articles",
        href: "/admin/news",
        icon: Newspaper,
      },
      {
        label: "Content Management",
        href: "/admin/content",
        icon: FolderCog,
      },
    ],
  },
  {
    title: "Finance, Reports & System",
    items: [
      {
        label: "Membership Plans",
        href: "/admin/plans",
        icon: CreditCard,
      },
      {
        label: "Subscriptions",
        href: "/admin/subscriptions",
        icon: FileText,
      },
      {
        label: "Payments",
        href: "/admin/payments",
        icon: Receipt,
      },
      {
        label: "Reports & Analytics",
        href: "/admin/reports",
        icon: FileSpreadsheet,
      },
      {
        label: "Support Tickets",
        href: "/admin/tickets",
        icon: MessageSquareMore,
      },
      {
        label: "Notifications",
        href: "/admin/notifications",
        icon: Bell,
      },
      {
        label: "Audit Logs",
        href: "/admin/audit-logs",
        icon: History,
      },
      {
        label: "Platform Settings",
        href: "/admin/settings",
        icon: Sliders,
      },
    ],
  },
];
