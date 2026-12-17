import type { Metadata } from "next";

import JobSeekerOverview from "@/components/dashboard/job-seeker/JobSeekerOverview";

export const metadata: Metadata = {
  title: "Job Seeker Dashboard | D5 Connect",
  robots: {
    index: false,
    follow: false,
  },
};

export default function JobSeekerDashboardPage() {
  return <JobSeekerOverview />;
}