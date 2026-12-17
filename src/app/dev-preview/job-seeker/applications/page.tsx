import Link from "next/link";

import MyApplications from "@/components/dashboard/job-seeker/applications/MyApplications";

export default function ApplicationsPreviewPage() {
  return (
    <main className="min-h-screen bg-[#f6f8f7] p-5 sm:p-10">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/dev-preview/job-seeker/jobs"
          className="mb-6 inline-block text-sm font-semibold text-brand-secondary"
        >
          Back to Find Jobs Preview
        </Link>

        <MyApplications />

      </div>
    </main>
  );
}