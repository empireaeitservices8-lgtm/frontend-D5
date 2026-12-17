import Link from "next/link";

import {
  ArrowRight,
  Building2,
  ShieldCheck,
} from "lucide-react";

import EmployerCard from "@/components/public/employers/EmployerCard";
import type { Employer } from "@/types/employer";

export default function TrustedEmployers({
  employers = [],
  loading = false,
}: {
  employers?: Employer[];
  loading?: boolean;
}) {
  return (
    <section className="bg-white py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mx-auto mb-12 max-w-3xl text-center">

          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-brand-secondary">

            <ShieldCheck size={16} />

            CONNECT WITH HEALTHCARE LEADERS

          </div>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">

            Trusted Healthcare{" "}

            <span className="text-brand-secondary">
              Employers
            </span>

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

            Discover leading hospitals, clinics, healthcare
            institutions and medical organisations.
            Find opportunities with employers that match
            your career aspirations.

          </p>

        </div>

        {/* Employer Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : employers.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {employers.map((employer) => (
              <EmployerCard key={employer.id} employer={employer} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center">
            <Building2 size={36} className="mx-auto text-slate-400" />
            <h3 className="mt-4 text-lg font-bold text-brand-dark">
              No Employers Listed Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Healthcare organizations joining D5 Connect will appear here.
            </p>
          </div>
        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <Link
            href="/employers"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Explore All Employers

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

    </section>
  );
}