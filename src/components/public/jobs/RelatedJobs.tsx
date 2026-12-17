import Link from "next/link";
import { ArrowRight } from "lucide-react";

import JobCard from "@/components/public/jobs/JobCard";

import { featuredJobs } from "@/constants/featuredJobs";

import type { Job } from "@/types/job";

interface RelatedJobsProps {
  currentJob: Job;
}

export default function RelatedJobs({
  currentJob,
}: RelatedJobsProps) {
  const otherJobs = featuredJobs.filter(
    (job) => job.id !== currentJob.id
  );

  const relatedJobs = [...otherJobs]
    .sort((a, b) => {
      const score = (job: Job) =>
        Number(job.specialty === currentJob.specialty) * 3 +
        Number(job.location === currentJob.location) * 2 +
        Number(job.jobType === currentJob.jobType);

      return score(b) - score(a);
    })
    .slice(0, 3);

  if (relatedJobs.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-14 lg:py-20">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-2xl font-bold text-brand-dark sm:text-3xl">
              Related Healthcare Jobs
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Explore other opportunities that may
              match your interests.
            </p>

          </div>

          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary"
          >
            View All Jobs
            <ArrowRight size={18} />
          </Link>

        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {relatedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
            />
          ))}

        </div>

      </div>

    </section>
  );
}