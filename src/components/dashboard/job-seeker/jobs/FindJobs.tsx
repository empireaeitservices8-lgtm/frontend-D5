
"use client";

import { useMemo, useState } from "react";

import Link from "next/link";

import {
  Search,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  BriefcaseBusiness,
  Bookmark,
  ClipboardList,
  SearchX,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
  Info,
  HeartPulse,
} from "lucide-react";

import { featuredJobs } from "@/constants/featuredJobs";

import type { Job } from "@/types/job";
import type { ApplyJobPayload } from "@/types/jobApplication";

import DashboardJobCard from "./DashboardJobCard";
import ApplyJobModal from "./ApplyJobModal";

const PAGE_SIZE = 6;

const initialFilters = {
  search: "",
  location: "",
  specialty: "",
  jobType: "",
  workMode: "",
  minSalary: "",
  verifiedOnly: false,
};

type Filters = typeof initialFilters;

const jobTypes = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "LOCUM", label: "Locum" },
];

const workModes = [
  { value: "ON_SITE", label: "On Site" },
  { value: "REMOTE", label: "Remote" },
  { value: "HYBRID", label: "Hybrid" },
];

const salaryOptions = [
  { value: "15000", label: "₹15,000+" },
  { value: "25000", label: "₹25,000+" },
  { value: "50000", label: "₹50,000+" },
  { value: "75000", label: "₹75,000+" },
  { value: "100000", label: "₹1,00,000+" },
];

const specialties = Array.from(
  new Set(featuredJobs.map((job) => job.specialty))
).sort();

const locations = Array.from(
  new Set(featuredJobs.map((job) => job.location))
).sort();

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-brand-dark">
        {label}
      </span>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-600 outline-none focus:border-emerald-500"
      >
        <option value="">All {label}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function FindJobs() {
  const [filters, setFilters] =
    useState<Filters>(initialFilters);

  const [sort, setSort] = useState("LATEST");
  const [page, setPage] = useState(1);

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);

  const [selectedJob, setSelectedJob] =
    useState<Job | null>(null);

  const [mobileFilters, setMobileFilters] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [message, setMessage] = useState("");

  function updateFilter<K extends keyof Filters>(
    key: K,
    value: Filters[K]
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPage(1);
  }

  function resetFilters() {
    setFilters(initialFilters);
    setSort("LATEST");
    setSavedOnly(false);
    setPage(1);
  }

  function toggleSaved(jobId: string) {
    const alreadySaved = savedIds.includes(jobId);

    setSavedIds((previous) =>
      previous.includes(jobId)
        ? previous.filter((id) => id !== jobId)
        : [...previous, jobId]
    );

    setMessage(
      alreadySaved
        ? "Job removed from your saved list for this session."
        : "Job saved for this session."
    );

    setPage(1);
  }

  async function handleApplication(
    payload: ApplyJobPayload
  ) {
    if (appliedIds.includes(payload.jobId)) {
      throw new Error(
        "You have already applied for this job."
      );
    }

    setAppliedIds((previous) =>
      previous.includes(payload.jobId)
        ? previous
        : [...previous, payload.jobId]
    );

    setMessage(
      "Demo application completed. No application has been sent to the employer."
    );
  }

  const filteredJobs = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    const result = featuredJobs.filter((job) => {
      const matchesSearch =
        !search ||
        [
          job.title,
          job.employerName,
          job.specialty,
          job.location,
        ].some((value) =>
          value.toLowerCase().includes(search)
        );

      return (
        matchesSearch &&
        (
          !filters.location ||
          job.location === filters.location
        ) &&
        (
          !filters.specialty ||
          job.specialty === filters.specialty
        ) &&
        (
          !filters.jobType ||
          job.jobType === filters.jobType
        ) &&
        (
          !filters.workMode ||
          job.workMode === filters.workMode
        ) &&
        (
          !filters.minSalary ||
          job.salaryMin >= Number(filters.minSalary)
        ) &&
        (
          !filters.verifiedOnly ||
          job.isVerified
        ) &&
        (
          !savedOnly ||
          savedIds.includes(job.id)
        )
      );
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "SALARY_HIGH":
          return b.salaryMax - a.salaryMax;

        case "SALARY_LOW":
          return a.salaryMin - b.salaryMin;

        case "TITLE_ASC":
          return a.title.localeCompare(b.title);

        default:
          return (
            new Date(b.postedAt).getTime() -
            new Date(a.postedAt).getTime()
          );
      }
    });
  }, [filters, sort, savedOnly, savedIds]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredJobs.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleJobs = filteredJobs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Find Jobs
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Discover healthcare opportunities that match
          your professional goals.
        </p>
      </div>

      {/* Search Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-6 text-white sm:p-8">
        <HeartPulse
          size={230}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-16 -right-8 text-white/10"
        />

        <div className="relative">
          <p className="text-xs font-semibold tracking-widest text-emerald-200">
            DISCOVER YOUR NEXT OPPORTUNITY
          </p>

          <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
            Your next healthcare career starts here.
          </h2>

          <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-3 sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <Search
                size={21}
                className="shrink-0 text-brand-secondary"
              />

              <input
                aria-label="Search jobs"
                value={filters.search}
                onChange={(e) =>
                  updateFilter("search", e.target.value)
                }
                placeholder="Job title, specialty or employer"
                className="w-full py-3 text-sm text-brand-dark outline-none"
              />
            </div>

            <div className="flex items-center gap-3 border-t border-slate-100 px-3 sm:border-l sm:border-t-0">
              <MapPin
                size={20}
                className="shrink-0 text-brand-secondary"
              />

              <select
                aria-label="Job location"
                value={filters.location}
                onChange={(e) =>
                  updateFilter("location", e.target.value)
                }
                className="w-full bg-white py-3 text-sm text-slate-600 outline-none sm:max-w-48"
              >
                <option value="">All Locations</option>

                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="mt-3 text-xs text-emerald-100">
            Results update automatically as you search.
          </p>
        </div>
      </section>

      {/* Demo Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-500">
        <Info
          size={18}
          className="mt-0.5 shrink-0 text-brand-secondary"
        />

        Sample jobs are displayed for development.
        Saved jobs and applications are temporary
        and reset when this page is reloaded.
      </div>

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={20} className="shrink-0" />

          <span className="flex-1">{message}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Summary Cards */}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Available Jobs",
            value: featuredJobs.length,
            icon: BriefcaseBusiness,
            action: () => resetFilters(),
          },
          {
            label: "Saved This Session",
            value: savedIds.length,
            icon: Bookmark,
            action: () => {
              setFilters(initialFilters);
              setSavedOnly(true);
              setPage(1);
            },
          },
          {
            label: "Demo Applications",
            value: appliedIds.length,
            icon: ClipboardList,
          },
        ].map((item) => {
          const Icon = item.icon;

          const content = (
            <>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                <Icon size={22} />
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  {item.label}
                </p>

                <p className="mt-1 text-2xl font-semibold text-brand-dark">
                  {item.value}
                </p>
              </div>
            </>
          );

          const className =
            "flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left";

          return item.action ? (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`${className} hover:border-emerald-300`}
            >
              {content}
            </button>
          ) : (
            <div key={item.label} className={className}>
              {content}
            </div>
          );
        })}
      </div>

      {/* Main Jobs Layout */}

      <div className="grid items-start gap-6 xl:grid-cols-[245px_minmax(0,1fr)]">

        {/* Filters */}

        <aside
          className={`rounded-2xl border border-slate-200 bg-white p-5 ${
            mobileFilters ? "block" : "hidden"
          } xl:block`}
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
              <SlidersHorizontal size={18} />
              Filters
            </h2>

            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs font-medium text-brand-secondary"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <FilterSelect
              label="Specialties"
              value={filters.specialty}
              options={specialties.map((item) => ({
                value: item,
                label: item,
              }))}
              onChange={(value) =>
                updateFilter("specialty", value)
              }
            />

            <FilterSelect
              label="Job Types"
              value={filters.jobType}
              options={jobTypes}
              onChange={(value) =>
                updateFilter("jobType", value)
              }
            />

            <FilterSelect
              label="Work Modes"
              value={filters.workMode}
              options={workModes}
              onChange={(value) =>
                updateFilter("workMode", value)
              }
            />

            <FilterSelect
              label="Salary Ranges"
              value={filters.minSalary}
              options={salaryOptions}
              onChange={(value) =>
                updateFilter("minSalary", value)
              }
            />

            <div className="space-y-4 border-t border-slate-100 pt-5">
              <label className="flex items-center gap-3 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={filters.verifiedOnly}
                  onChange={(e) =>
                    updateFilter(
                      "verifiedOnly",
                      e.target.checked
                    )
                  }
                  className="h-4 w-4 accent-emerald-700"
                />

                Verified Employers Only
              </label>

              <label className="flex items-center gap-3 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={savedOnly}
                  onChange={(e) => {
                    setSavedOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="h-4 w-4 accent-emerald-700"
                />

                Saved Jobs Only
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileFilters(false)}
            className="mt-6 w-full rounded-xl bg-brand-primary py-3 text-xs font-semibold text-white xl:hidden"
          >
            Show Results
          </button>
        </aside>

        {/* Job Results */}

        <section className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-brand-dark">
                {savedOnly ? "Saved Jobs" : "Explore Opportunities"}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {filteredJobs.length} jobs found
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilters(!mobileFilters)}
                aria-expanded={mobileFilters}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs xl:hidden"
              >
                <SlidersHorizontal size={16} />
                Filters
              </button>

              <select
                aria-label="Sort jobs"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-600 outline-none"
              >
                <option value="LATEST">Latest Jobs</option>
                <option value="SALARY_HIGH">
                  Highest Salary
                </option>
                <option value="SALARY_LOW">
                  Lowest Salary
                </option>
                <option value="TITLE_ASC">
                  Job Title A–Z
                </option>
              </select>
            </div>
          </div>

          {visibleJobs.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {visibleJobs.map((job) => (
                <DashboardJobCard
                  key={job.id}
                  job={job}
                  isSaved={savedIds.includes(job.id)}
                  isApplied={appliedIds.includes(job.id)}
                  onSave={toggleSaved}
                  onApply={setSelectedJob}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
              <SearchX
                size={48}
                strokeWidth={1.5}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-5 text-lg font-semibold text-brand-dark">
                No jobs found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or filters.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-brand-primary px-5 py-3 text-xs font-semibold text-white"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Pagination */}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded-lg border border-slate-200 bg-white p-2.5 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-current={
                    currentPage === number
                      ? "page"
                      : undefined
                  }
                  onClick={() => setPage(number)}
                  className={`rounded-lg px-4 py-2.5 text-sm ${
                    currentPage === number
                      ? "bg-brand-primary text-white"
                      : "border border-slate-200 bg-white"
                  }`}
                >
                  {number}
                </button>
              ))}

              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded-lg border border-slate-200 bg-white p-2.5 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Profile CTA */}

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
        <div>
          <h2 className="font-semibold text-brand-dark">
            Strengthen your professional profile
          </h2>

          <p className="mt-2 text-xs leading-6 text-slate-600">
            Keep your qualifications, experience and skills
            updated before applying for healthcare jobs.
          </p>
        </div>

        <Link
          href="/job-seeker/profile"
          className="rounded-xl bg-brand-primary px-5 py-3 text-xs font-semibold text-white hover:bg-brand-secondary"
        >
          Update Profile
        </Link>
      </section>

      {/* Application Modal */}

      {selectedJob && (
        <ApplyJobModal
          key={selectedJob.id}
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onSubmit={handleApplication}
        />
      )}
    </div>
  );
}
