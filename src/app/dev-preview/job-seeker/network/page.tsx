
import Link from "next/link";

import ProfessionalNetwork from "@/components/dashboard/job-seeker/network/ProfessionalNetwork";

export default function NetworkPreviewPage() {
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
            href="/dev-preview/job-seeker/profile"
            className="text-sm font-semibold text-brand-secondary"
          >
            My Profile
          </Link>

          <Link
            href="/dev-preview/job-seeker/verification"
            className="text-sm font-semibold text-brand-secondary"
          >
            Credential Verification
          </Link>

          <Link
            href="/dev-preview/job-seeker/jobs"
            className="text-sm font-semibold text-brand-secondary"
          >
            Find Jobs
          </Link>

        </div>

        <ProfessionalNetwork />

      </div>

    </main>
  );
}
