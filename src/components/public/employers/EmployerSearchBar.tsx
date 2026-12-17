"use client";

import {
  Building2,
  Search,
  MapPin,
  ArrowRight,
} from "lucide-react";

import type {
  EmployerFilterValues,
} from "@/types/employerFilters";

interface EmployerSearchBarProps {
  filters: EmployerFilterValues;
  onChange: (filters: EmployerFilterValues) => void;
  onSearch: () => void;
}

export default function EmployerSearchBar({
  filters,
  onChange,
  onSearch,
}: EmployerSearchBarProps) {
  return (
    <section className="relative overflow-hidden bg-brand-primary py-12 lg:py-16">

      {/* Decorative Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border border-white/10"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Heading */}

        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-emerald-100">

          <Building2 size={16} />

          DISCOVER HEALTHCARE ORGANISATIONS

        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">

          Explore Healthcare Employers

        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-100 sm:text-base">

          Discover hospitals, clinics and healthcare
          organisations. Explore their profiles and
          find career opportunities that match your
          professional goals.

        </p>

        {/* Search Form */}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearch();
          }}
          className="mt-8 grid gap-3 rounded-2xl bg-white p-3 shadow-lg lg:grid-cols-[1.4fr_1fr_auto]"
        >

          {/* Employer Name */}

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">

            <Search
              size={21}
              className="shrink-0 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search employers"
              placeholder="Hospital or organisation name"
              value={filters.search}
              onChange={(event) =>
                onChange({
                  ...filters,
                  search: event.target.value,
                })
              }
              className="min-w-0 flex-1 bg-transparent py-4 text-sm text-brand-dark outline-none"
            />

          </div>

          {/* Location */}

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">

            <MapPin
              size={21}
              className="shrink-0 text-slate-400"
            />

            <input
              type="search"
              aria-label="Employer location"
              placeholder="City or location"
              value={filters.location}
              onChange={(event) =>
                onChange({
                  ...filters,
                  location: event.target.value,
                })
              }
              className="min-w-0 flex-1 bg-transparent py-4 text-sm text-brand-dark outline-none"
            />

          </div>

          {/* Search Button */}

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Find Employers

            <ArrowRight size={18} />

          </button>

        </form>

      </div>

    </section>
  );
}