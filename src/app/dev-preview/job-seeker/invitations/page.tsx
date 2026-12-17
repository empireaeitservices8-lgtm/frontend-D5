
import Link from "next/link";

import JobInvitations from "@/components/dashboard/job-seeker/invitations/JobInvitations";

export default function InvitationsPreviewPage() {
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
            href="/dev-preview/job-seeker/jobs"
            className="text-sm font-semibold text-brand-secondary"
          >
            Find Jobs
          </Link>

          <Link
            href="/dev-preview/job-seeker/applications"
            className="text-sm font-semibold text-brand-secondary"
          >
            My Applications
          </Link>

          <Link
            href="/dev-preview/job-seeker/saved-jobs"
            className="text-sm font-semibold text-brand-secondary"
          >
            Saved Jobs
          </Link>

        </div>

        <JobInvitations preview />

      </div>

    </main>
  );
}
