
"use client";

import {
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import {
  professionalExperienceOptions,
  professionalAvailabilityOptions,
  professionalRatingOptions,
} from "@/constants/professionalFilters";

import type {
  ProfessionalFilterValues,
} from "@/types/professionalFilters";

interface FilterOption {
  label: string;
  value: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  return (
    <label className="block">

      <span className="mb-2 block text-sm font-semibold text-brand-dark">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
      >

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}

      </select>

    </label>
  );
}

interface ProfessionalFiltersProps {
  filters: ProfessionalFilterValues;
  specialties: string[];
  qualifications: string[];
  onChange: (filters: ProfessionalFilterValues) => void;
  onReset: () => void;
}

export default function ProfessionalFilters({
  filters,
  specialties,
  qualifications,
  onChange,
  onReset,
}: ProfessionalFiltersProps) {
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

      {/* Filter Options */}

      <div className="mt-6 space-y-6">

        <FilterSelect
          label="Healthcare Specialty"
          value={filters.specialty}
          options={[
            {
              label: "All Specialties",
              value: "",
            },
            ...specialties.map((specialty) => ({
              label: specialty,
              value: specialty,
            })),
          ]}
          onChange={(value) =>
            onChange({
              ...filters,
              specialty: value,
            })
          }
        />

        <FilterSelect
          label="Qualification"
          value={filters.qualification}
          options={[
            {
              label: "All Qualifications",
              value: "",
            },
            ...qualifications.map((qualification) => ({
              label: qualification,
              value: qualification,
            })),
          ]}
          onChange={(value) =>
            onChange({
              ...filters,
              qualification: value,
            })
          }
        />

        <FilterSelect
          label="Experience"
          value={filters.minExperience}
          options={professionalExperienceOptions}
          onChange={(value) =>
            onChange({
              ...filters,
              minExperience: value,
            })
          }
        />

        <FilterSelect
          label="Availability"
          value={filters.availability}
          options={professionalAvailabilityOptions}
          onChange={(value) =>
            onChange({
              ...filters,
              availability: value,
            })
          }
        />

        <FilterSelect
          label="Minimum Rating"
          value={filters.minRating}
          options={professionalRatingOptions}
          onChange={(value) =>
            onChange({
              ...filters,
              minRating: value,
            })
          }
        />

      </div>

      {/* Verification Filter */}

      <div className="mt-6 border-t border-slate-100 pt-6">

        <div className="mb-4 flex items-center gap-2">

          <ShieldCheck
            size={19}
            className="text-emerald-600"
          />

          <h3 className="text-sm font-semibold text-brand-dark">
            Credential Verification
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
              Verified Professionals Only
            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">
              Show profiles marked as verified.
            </span>

          </div>

        </label>

      </div>

    </aside>
  );
}
