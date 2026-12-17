"use client";

import {
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";

import type {
  EmployerFilterValues,
} from "@/types/employerFilters";

interface EmployerFiltersProps {
  filters: EmployerFilterValues;
  organizationTypes: string[];
  onChange: (filters: EmployerFilterValues) => void;
  onReset: () => void;
}

export default function EmployerFilters({
  filters,
  organizationTypes,
  onChange,
  onReset,
}: EmployerFiltersProps) {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5">

      {/* Filter Header */}

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <SlidersHorizontal
            size={19}
            className="text-brand-primary"
          />

          <h2 className="font-bold text-brand-dark">
            Filters
          </h2>

        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs font-semibold text-brand-secondary hover:underline"
        >

          <RotateCcw size={13} />

          Reset

        </button>

      </div>

      {/* Organisation Type */}

      <div className="mt-6">

        <label className="block">

          <span className="mb-2 block text-sm font-semibold text-brand-dark">

            Organisation Type

          </span>

          <select
            value={filters.organizationType}
            onChange={(event) =>
              onChange({
                ...filters,
                organizationType: event.target.value,
              })
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >

            <option value="">
              All Organisations
            </option>

            {organizationTypes.map((type) => (
              <option
                key={type}
                value={type}
              >
                {type}
              </option>
            ))}

          </select>

        </label>

      </div>

      {/* Verified Employers */}

      <div className="mt-6 border-t border-slate-100 pt-6">

        <div className="mb-4 flex items-center gap-2">

          <ShieldCheck
            size={18}
            className="text-emerald-600"
          />

          <h3 className="text-sm font-semibold text-brand-dark">

            Verification

          </h3>

        </div>

        <label className="flex cursor-pointer items-start gap-3">

          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(event) =>
              onChange({
                ...filters,
                verifiedOnly: event.target.checked,
              })
            }
            className="mt-1 h-4 w-4 accent-emerald-700"
          />

          <div>

            <span className="block text-sm font-medium text-brand-dark">

              Verified Employers Only

            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">

              Show verified healthcare organisations.

            </span>

          </div>

        </label>

      </div>

      {/* Currently Hiring */}

      <div className="mt-6 border-t border-slate-100 pt-6">

        <div className="mb-4 flex items-center gap-2">

          <BriefcaseBusiness
            size={18}
            className="text-brand-secondary"
          />

          <h3 className="text-sm font-semibold text-brand-dark">

            Recruitment Status

          </h3>

        </div>

        <label className="flex cursor-pointer items-start gap-3">

          <input
            type="checkbox"
            checked={filters.hiringOnly}
            onChange={(event) =>
              onChange({
                ...filters,
                hiringOnly: event.target.checked,
              })
            }
            className="mt-1 h-4 w-4 accent-emerald-700"
          />

          <div>

            <span className="block text-sm font-medium text-brand-dark">

              Currently Hiring

            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">

              Show employers with available job openings.

            </span>

          </div>

        </label>

      </div>

    </aside>
  );
}