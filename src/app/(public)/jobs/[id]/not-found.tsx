import Link from "next/link";

import {
  SearchX,
  ArrowLeft,
} from "lucide-react";

export default function JobNotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-brand-background px-5 py-20">

      <div className="max-w-md text-center">

        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">

          <SearchX size={45} strokeWidth={1.5} />

        </div>

        <h1 className="mt-6 text-3xl font-bold text-brand-dark">
          Job Not Found
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-500">
          The job you are looking for may have been
          removed, closed or is no longer available.
          Explore other healthcare opportunities.
        </p>

        <Link
          href="/jobs"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <ArrowLeft size={18} />
          Browse Available Jobs
        </Link>

      </div>

    </section>
  );
}