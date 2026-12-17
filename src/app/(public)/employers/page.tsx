import type { Metadata } from "next";
import { Suspense } from "react";

import EmployerListing from "@/components/public/employers/EmployerListing";

export const metadata: Metadata = {
  title: "Healthcare Employers | D5 Connect",
  description:
    "Explore healthcare organisations, hospitals, clinics and diagnostic centres. Discover employer profiles and healthcare career opportunities.",
};

function EmployersLoading() {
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

      {/* Employer Cards Skeleton */}

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 lg:grid-cols-[260px_1fr]">

        <div className="hidden h-96 animate-pulse rounded-2xl bg-slate-200 lg:block" />

        <div className="grid gap-5 md:grid-cols-2">

          {Array.from({ length: 6 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-56 animate-pulse rounded-2xl bg-slate-200"
              />
            )
          )}

        </div>

      </div>

    </div>
  );
}

export default function EmployersPage() {
  return (
    <Suspense fallback={<EmployersLoading />}>
      <EmployerListing />
    </Suspense>
  );
}