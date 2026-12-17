import Link from "next/link";

import {
  BriefcaseBusiness,
  ArrowRight,
  SearchX,
} from "lucide-react";

import JobCard from "@/components/public/jobs/JobCard";

import type { Employer } from "@/types/employer";
import type { Job } from "@/types/job";

interface EmployerJobsProps {
  employer: Employer;
  jobs?: Job[];
}

export default function EmployerJobs({
  employer,
  jobs = [],
}: EmployerJobsProps) {
  const employerJobs = jobs;

  return (
    <section
      id="open-jobs"
      className="scroll-mt-28 bg-white py-14 lg:py-20"
    >

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>

            <div className="flex items-center gap-3">

              <BriefcaseBusiness
                size={25}
                className="text-brand-secondary"
              />

              <h2 className="text-2xl font-bold text-brand-dark sm:text-3xl">
                Available Job Openings
              </h2>

            </div>

            <p className="mt-3 text-sm text-slate-500">
              Explore career opportunities at {employer.name}.
            </p>

          </div>

          <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">

            {employerJobs.length} Sample Listings

          </span>

        </div>

        {/* Available Jobs */}

        {employerJobs.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {employerJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
              />
            ))}

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center">

            <SearchX
              size={48}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-5 text-xl font-bold text-brand-dark">
              No Job Listings Available
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              There are currently no matching job listings
              for this organisation in our demonstration
              dataset.
            </p>

            <Link
              href="/jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
            >
              Explore Other Jobs
              <ArrowRight size={17} />
            </Link>

          </div>
        )}

        {employerJobs.length > 0 && (
          <div className="mt-8 text-center">

            <Link
              href={`/jobs?search=${encodeURIComponent(
                employer.name
              )}`}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 px-6 py-3 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
            >
              View All Jobs from this Employer
              <ArrowRight size={17} />
            </Link>

          </div>
        )}

      </div>

    </section>
  );
}