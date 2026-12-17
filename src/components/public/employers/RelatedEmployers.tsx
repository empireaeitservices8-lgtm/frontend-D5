import Link from "next/link";
import { ArrowRight } from "lucide-react";

import EmployerCard from "@/components/public/employers/EmployerCard";

import { featuredEmployers } from "@/constants/featuredEmployers";

import type { Employer } from "@/types/employer";

interface RelatedEmployersProps {
  currentEmployer: Employer;
}

export default function RelatedEmployers({
  currentEmployer,
}: RelatedEmployersProps) {
  function getScore(employer: Employer) {
    return (
      Number(
        employer.organizationType ===
          currentEmployer.organizationType
      ) * 3 +
      Number(
        employer.location === currentEmployer.location
      ) * 2 +
      Number(employer.isVerified)
    );
  }

  const relatedEmployers = featuredEmployers
    .filter(
      (employer) => employer.id !== currentEmployer.id
    )
    .sort((a, b) => getScore(b) - getScore(a))
    .slice(0, 3);

  if (relatedEmployers.length === 0) {
    return null;
  }

  return (
    <section className="bg-brand-background py-14 lg:py-20">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-2xl font-bold text-brand-dark sm:text-3xl">
              Explore Similar Employers
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Discover other healthcare organisations
              and career opportunities.
            </p>

          </div>

          <Link
            href="/employers"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
          >
            View All Employers
            <ArrowRight size={18} />
          </Link>

        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {relatedEmployers.map((employer) => (
            <EmployerCard
              key={employer.id}
              employer={employer}
            />
          ))}

        </div>

      </div>

    </section>
  );
}