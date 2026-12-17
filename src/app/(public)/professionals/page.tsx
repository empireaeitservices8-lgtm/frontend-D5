
import type { Metadata } from "next";
import { Suspense } from "react";

import ProfessionalListing from "@/components/public/professionals/ProfessionalListing";

export const metadata: Metadata = {
  title: "Healthcare Professionals | D5 Connect",

  description:
    "Discover healthcare professionals across specialties. Explore qualifications, experience, professional skills and availability.",
};

function ProfessionalsLoading() {
  return (
    <div className="min-h-[60vh] bg-brand-background">

      {/* Search Skeleton */}

      <div className="h-64 animate-pulse bg-emerald-900" />

      {/* Statistics Skeleton */}

      <div className="mx-auto grid max-w-7xl gap-4 px-5 py-7 sm:grid-cols-3">

        {Array.from({ length: 3 }).map(
          (_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl bg-slate-200"
            />
          )
        )}

      </div>

      {/* Directory Skeleton */}

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 lg:grid-cols-[260px_1fr]">

        <div className="hidden h-[500px] animate-pulse rounded-2xl bg-slate-200 lg:block" />

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {Array.from({ length: 6 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-2xl bg-slate-200"
              />
            )
          )}

        </div>

      </div>

    </div>
  );
}

export default function ProfessionalsPage() {
  return (
    <Suspense fallback={<ProfessionalsLoading />}>

      <ProfessionalListing />

    </Suspense>
  );
}
