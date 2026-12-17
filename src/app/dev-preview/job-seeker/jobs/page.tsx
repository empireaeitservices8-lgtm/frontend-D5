
import Link from "next/link";

import FindJobs from "@/components/dashboard/job-seeker/jobs/FindJobs";

export default function FindJobsPreviewPage() {
  return (
    <main className="min-h-screen bg-[#f6f8f7] p-5 sm:p-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-6 flex flex-wrap gap-5">

          <Link
            href="/dev-preview/job-seeker"
            className="text-sm font-semibold text-brand-secondary"
          >
            Dashboard Overview
          </Link>

          <Link
            href="/dev-preview/job-seeker/saved-jobs"
            className="text-sm font-semibold text-brand-secondary"
          >
            View Saved Jobs
          </Link>

          <Link
            href="/dev-preview/job-seeker/applications"
            className="text-sm font-semibold text-brand-secondary"
          >
            View My Applications
          </Link>

        </div>

        <FindJobs />

      </div>
    </main>
  );
}
