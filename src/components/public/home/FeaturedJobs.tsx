import Link from "next/link";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";

import JobCard from "@/components/public/jobs/JobCard";
import type { Job } from "@/types/job";

export default function FeaturedJobs({
  jobs = [],
  loading = false,
}: {
  jobs?: Job[];
  loading?: boolean;
}) {
  return (
    <section className="bg-[#f8fafc] py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
              Discover Your Next Opportunity
            </span>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
              Featured Healthcare Jobs
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
              Explore career opportunities from leading
              healthcare organisations and find a role
              that matches your skills and aspirations.
            </p>

          </div>

          <Link
            href="/jobs"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-brand-primary transition-colors hover:bg-emerald-50"
          >
            View All Jobs
            <ArrowRight size={17} />
          </Link>

        </div>

        {/* Job Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
            <BriefcaseBusiness size={36} className="mx-auto text-slate-400" />
            <h3 className="mt-4 text-lg font-bold text-brand-dark">
              No Featured Jobs Published Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Verified hospitals and clinics will publish new healthcare
              openings here soon.
            </p>
          </div>
        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <p className="text-sm text-slate-500">
            Looking for more opportunities?
          </p>

          <Link
            href="/jobs"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >
            Explore All Healthcare Jobs
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>

    </section>
  );
}