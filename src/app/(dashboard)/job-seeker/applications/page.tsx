
import type { Metadata } from "next";

import MyApplications from "@/components/dashboard/job-seeker/applications/MyApplications";

export const metadata: Metadata = {
  title: "My Applications | D5 Connect",
  description: "Track your healthcare job applications.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ApplicationsPage() {
  return <MyApplications />;
}
