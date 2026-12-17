
import Link from "next/link";

import SavedJobs from "@/components/dashboard/job-seeker/saved-jobs/SavedJobs";

export default function SavedJobsPreviewPage() {
  return (
    <main className="min-h-screen bg-[#f6f8f7] p-5 sm:p-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-6 flex flex-wrap gap-5">

          <Link
            href="/dev-preview/job-seeker/jobs"
            className="text-sm font-semibold text-brand-secondary"
          >
            Back to Find Jobs
          </Link>

          <Link
            href="/dev-preview/job-seeker/applications"
            className="text-sm font-semibold text-brand-secondary"
          >
            My Applications
          </Link>

        </div>

        <SavedJobs preview />

      </div>
    </main>
  );
}
