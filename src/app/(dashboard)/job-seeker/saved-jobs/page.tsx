
import type { Metadata } from "next";

import SavedJobs from "@/components/dashboard/job-seeker/saved-jobs/SavedJobs";

export const metadata: Metadata = {
  title: "Saved Jobs | D5 Connect",
  description: "Manage your saved healthcare job opportunities.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SavedJobsPage() {
  return <SavedJobs />;
}
