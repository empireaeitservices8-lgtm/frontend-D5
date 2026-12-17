import Link from "next/link";

import {
  ArrowRight,
  UsersRound,
} from "lucide-react";

import ProfessionalCard from "@/components/public/professionals/ProfessionalCard";
import type { Professional } from "@/types/professional";

export default function FeaturedProfessionals({
  professionals = [],
  loading = false,
}: {
  professionals?: Professional[];
  loading?: boolean;
}) {
  return (
    <section className="bg-brand-background py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mx-auto mb-12 max-w-3xl text-center">

          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold text-brand-secondary">

            <UsersRound size={16} />

            DISCOVER EXCEPTIONAL TALENT

          </div>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">

            Top-Rated Healthcare{" "}

            <span className="text-brand-secondary">
              Professionals
            </span>

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

            Discover skilled healthcare professionals
            across various specialties. Explore their
            qualifications, experience and expertise
            to find the right talent for your organisation.

          </p>

        </div>

        {/* Professional Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : professionals.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {professionals.map((professional) => (
              <ProfessionalCard
                key={professional.id}
                professional={professional}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
            <UsersRound size={36} className="mx-auto text-slate-400" />
            <h3 className="mt-4 text-lg font-bold text-brand-dark">
              No Public Professional Profiles Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Healthcare professionals who enable public directory visibility
              will appear here.
            </p>
          </div>
        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <p className="text-sm text-slate-500">
            Find the right healthcare talent for your organisation.
          </p>

          <Link
            href="/professionals"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-7 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-emerald-50"
          >

            Explore All Professionals

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

    </section>
  );
}