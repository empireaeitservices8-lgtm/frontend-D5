
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  BadgeCheck,
  SlidersHorizontal,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  SearchX,
  AlertCircle,
  Clock,
  Users,
} from "lucide-react";

import {
  useJobSeekerJobs,
} from "@/hooks/useJobSeekerJobs";

import { savedJobService } from "@/services/savedJobService";
import { applicationService } from "@/services/applicationService";

import {
  formatJobSalary,
  formatJobDate,
  jobTypeLabels,
  workModeLabels,
} from "@/lib/jobFormatters";

import type {
  JobSeekerJob,
  JobType,
  WorkMode,
  JobSortOption,
} from "@/types/jobSeekerJob";

// ==========================================
// JOB CARD COMPONENT
// ==========================================

function JobCard({
  job,
  isSaved,
  isApplied,
  savingId,
  onToggleSave,
}: {
  job: JobSeekerJob;
  isSaved: boolean;
  isApplied: boolean;
  savingId: string | null;
  onToggleSave: (jobId: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md">

      {/* Employer and Job Information */}

      <div className="flex items-start gap-4">

        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50">

          {job.employerLogo ? (
            <SafeImage
              src={job.employerLogo}
              alt={job.employerName}
              fill
              sizes="56px"
              className="object-contain"
              fallback={
                <Building2
                  size={26}
                  className="text-emerald-700"
                />
              }
            />
          ) : (
            <Building2
              size={26}
              className="text-emerald-700"
            />
          )}

        </div>

        <div className="min-w-0 flex-1">

          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/job-seeker/jobs/${job.id}`}
              className="text-lg font-semibold text-slate-900 hover:text-emerald-700"
            >
              {job.title}
            </Link>

            <button
              type="button"
              aria-label={isSaved ? "Remove saved job" : "Save job"}
              disabled={savingId === job.id}
              onClick={() => onToggleSave(job.id)}
              className={`rounded-lg border p-2 transition ${
                isSaved
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              <Bookmark
                size={16}
                className={isSaved ? "fill-emerald-700" : ""}
              />
            </button>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">

            <span>{job.employerName}</span>

            {job.isVerified && (
              <BadgeCheck
                size={17}
                className="text-emerald-600"
              />
            )}

          </div>

          <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">

            <MapPin size={15} />

            {job.location}

          </div>

        </div>

      </div>

      {/* Job Badges */}

      <div className="mt-4 flex flex-wrap gap-2">

        {job.isUrgent && (
          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
            Urgent Hiring
          </span>
        )}

        {job.isFeatured && (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            Featured
          </span>
        )}

        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          {job.specialty}
        </span>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
          {jobTypeLabels[job.jobType] || job.jobType || "Full Time"}
        </span>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
          {workModeLabels[job.workMode] || job.workMode || "On-site"}
        </span>

      </div>

      {/* Job Information */}

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-600">

        <div className="flex items-center gap-2">
          <BriefcaseBusiness size={16} />
          {job.experience}
        </div>

        <div className="flex items-center gap-2">
          <Users size={16} />
          {job.vacancies} vacancies
        </div>

        <div className="col-span-2 flex items-center gap-2">
          <Clock size={16} />
          Posted {formatJobDate(job.postedAt)}
        </div>

      </div>

      {/* Skills */}

      {job.skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">

          {job.skills.slice(0, 4).map(
            (skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
              >
                {skill}
              </span>
            )
          )}

          {job.skills.length > 4 && (
            <span className="px-2 py-1 text-xs text-slate-500">
              +{job.skills.length - 4} more
            </span>
          )}

        </div>
      )}

      {/* Salary and Action */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">

        <div>

          <p className="text-xs text-slate-500">
            Salary
          </p>

          <p className="mt-1 font-semibold text-emerald-700">
            {formatJobSalary(job)}
          </p>

        </div>

        <Link
          href={`/job-seeker/jobs/${job.id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
        >
          {isApplied ? (
            <>
              <CheckCircle2 size={16} />
              Applied
            </>
          ) : (
            <>
              View Details
              <ArrowRight size={16} />
            </>
          )}
        </Link>

      </div>

    </div>
  );
}

// ==========================================
// LOADING SKELETON
// ==========================================

function JobSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5">

      <div className="flex gap-4">

        <div className="h-14 w-14 rounded-xl bg-slate-200" />

        <div className="flex-1 space-y-3">
          <div className="h-5 w-3/4 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-100" />
          <div className="h-4 w-1/3 rounded bg-slate-100" />
        </div>

      </div>

      <div className="mt-5 flex gap-2">
        <div className="h-7 w-20 rounded-full bg-slate-100" />
        <div className="h-7 w-24 rounded-full bg-slate-100" />
        <div className="h-7 w-16 rounded-full bg-slate-100" />
      </div>

      <div className="mt-5 space-y-3">
        <div className="h-4 w-2/3 rounded bg-slate-100" />
        <div className="h-4 w-1/2 rounded bg-slate-100" />
      </div>

      <div className="mt-6 flex justify-between border-t border-slate-100 pt-4">
        <div className="h-9 w-32 rounded bg-slate-100" />
        <div className="h-9 w-28 rounded-lg bg-slate-200" />
      </div>

    </div>
  );
}

// ==========================================
// COMMON FILTER STYLING
// ==========================================

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

// ==========================================
// FIND JOBS PAGE
// ==========================================

export default function FindJobsPage() {

  // ========================================
  // BACKEND API HOOK
  // ========================================

  const {
    jobs,
    total,
    page,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    filters,
    loading,
    error,
    updateFilter,
    resetFilters,
    goToPage,
    refresh,
  } = useJobSeekerJobs();

  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      savedJobService.getSavedJobIds().catch(() => [] as string[]),
      applicationService.listApplications({ limit: 50 }).catch(() => null),
    ]).then(([saved, appsRes]) => {
      if (!active) return;
      setSavedIds(new Set(saved));
      const items = appsRes?.items ?? [];
      setAppliedIds(
        new Set(
          items
            .filter((item) => item.status !== "WITHDRAWN")
            .map((item) => item.jobId)
        )
      );
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleToggleSave(jobId: string) {
    if (savingId) return;
    setSavingId(jobId);
    try {
      if (savedIds.has(jobId)) {
        await savedJobService.removeSavedJob(jobId);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
      } else {
        await savedJobService.saveJob(jobId);
        setSavedIds((prev) => new Set(prev).add(jobId));
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="min-h-screen space-y-6">

      {/* Page Header */}

      <div>

        <h1 className="text-2xl font-bold text-slate-900">
          Find Jobs
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Discover healthcare career opportunities
          that match your skills and experience.
        </p>

      </div>

      {/* Search Section */}

      <div className="rounded-xl border border-slate-200 bg-white p-5">

        <div className="grid gap-4 md:grid-cols-2">

          {/* Search */}

          <div className="relative">

            <Search
              size={19}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              aria-label="Search jobs"
              placeholder="Job title, hospital or skill"
              value={filters.search ?? ""}
              onChange={(event) =>
                updateFilter(
                  "search",
                  event.target.value
                )
              }
              className={`${inputClass} pl-10`}
            />

          </div>

          {/* Location */}

          <div className="relative">

            <MapPin
              size={19}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              aria-label="Search location"
              placeholder="City, state or country"
              value={filters.location ?? ""}
              onChange={(event) =>
                updateFilter(
                  "location",
                  event.target.value
                )
              }
              className={`${inputClass} pl-10`}
            />

          </div>

        </div>

      </div>

      {/* Main Content */}

      <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">

        {/* Filters Sidebar */}

        <aside className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-2">

              <SlidersHorizontal
                size={18}
                className="text-emerald-700"
              />

              <h2 className="font-semibold text-slate-900">
                Filters
              </h2>

            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Reset
            </button>

          </div>

          {/* Specialty */}

          <div>

            <label
              htmlFor="specialty"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Specialty
            </label>

            <input
              id="specialty"
              type="text"
              placeholder="e.g. Nursing"
              value={filters.specialty ?? ""}
              onChange={(event) =>
                updateFilter(
                  "specialty",
                  event.target.value
                )
              }
              className={inputClass}
            />

          </div>

          {/* Job Type */}

          <div>

            <label
              htmlFor="jobType"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Job Type
            </label>

            <select
              id="jobType"
              value={filters.jobType ?? ""}
              onChange={(event) =>
                updateFilter(
                  "jobType",
                  event.target.value as JobType | ""
                )
              }
              className={inputClass}
            >
              <option value="">
                All Job Types
              </option>

              <option value="FULL_TIME">
                Full Time
              </option>

              <option value="PART_TIME">
                Part Time
              </option>

              <option value="CONTRACT">
                Contract
              </option>

              <option value="LOCUM">
                Locum
              </option>

            </select>

          </div>

          {/* Work Mode */}

          <div>

            <label
              htmlFor="workMode"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Work Mode
            </label>

            <select
              id="workMode"
              value={filters.workMode ?? ""}
              onChange={(event) =>
                updateFilter(
                  "workMode",
                  event.target.value as WorkMode | ""
                )
              }
              className={inputClass}
            >
              <option value="">
                All Work Modes
              </option>

              <option value="ON_SITE">
                On-site
              </option>

              <option value="REMOTE">
                Remote
              </option>

              <option value="HYBRID">
                Hybrid
              </option>

            </select>

          </div>

          {/* Experience */}

          <div>

            <label
              htmlFor="experience"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Your Experience
            </label>

            <input
              id="experience"
              type="number"
              min={0}
              max={80}
              step={1}
              placeholder="Years of experience"
              value={filters.experience ?? ""}
              onChange={(event) =>
                updateFilter(
                  "experience",
                  event.target.value === ""
                    ? ""
                    : Number(event.target.value)
                )
              }
              className={inputClass}
            />

          </div>

          {/* Salary */}

          <div>

            <label
              htmlFor="salary"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Minimum Monthly Salary (₹)
            </label>

            <input
              id="salary"
              type="number"
              min={0}
              placeholder="e.g. 30000"
              value={filters.minSalary ?? ""}
              onChange={(event) =>
                updateFilter(
                  "minSalary",
                  event.target.value
                )
              }
              className={inputClass}
            />

          </div>

          {/* Additional Filters */}

          <div className="space-y-3 border-t border-slate-100 pt-4">

            <h3 className="text-sm font-semibold text-slate-700">
              Additional Filters
            </h3>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">

              <input
                type="checkbox"
                checked={
                  filters.verifiedOnly ?? false
                }
                onChange={(event) =>
                  updateFilter(
                    "verifiedOnly",
                    event.target.checked
                  )
                }
                className="h-4 w-4 accent-emerald-700"
              />

              Verified Employers

            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">

              <input
                type="checkbox"
                checked={
                  filters.urgentOnly ?? false
                }
                onChange={(event) =>
                  updateFilter(
                    "urgentOnly",
                    event.target.checked
                  )
                }
                className="h-4 w-4 accent-emerald-700"
              />

              Urgent Hiring

            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">

              <input
                type="checkbox"
                checked={
                  filters.featuredOnly ?? false
                }
                onChange={(event) =>
                  updateFilter(
                    "featuredOnly",
                    event.target.checked
                  )
                }
                className="h-4 w-4 accent-emerald-700"
              />

              Featured Jobs

            </label>

          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="w-full rounded-lg border border-emerald-700 px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            Clear All Filters
          </button>

        </aside>

        {/* Job Results */}

        <section className="min-w-0 space-y-4">

          {/* Results Header */}

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>

              <h2 className="text-lg font-semibold text-slate-900">

                {loading
                  ? "Finding jobs..."
                  : error
                    ? "Jobs unavailable"
                    : `${total} ${
                        total === 1 ? "Job" : "Jobs"
                      } Found`}

              </h2>

              <p className="text-xs text-slate-500">
                Explore available healthcare opportunities
              </p>

            </div>

            <div className="flex items-center gap-2">

              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                title="Refresh jobs"
                aria-label="Refresh jobs"
                className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >

                <RefreshCw
                  size={16}
                  className={
                    loading ? "animate-spin" : ""
                  }
                />

              </button>

              <select
                aria-label="Sort jobs"
                value={filters.sort ?? "LATEST"}
                onChange={(event) =>
                  updateFilter(
                    "sort",
                    event.target.value as JobSortOption
                  )
                }
                className={inputClass}
              >

                <option value="LATEST">
                  Latest Jobs
                </option>

                <option value="OLDEST">
                  Oldest Jobs
                </option>

                <option value="SALARY_HIGH">
                  Highest Salary
                </option>

                <option value="SALARY_LOW">
                  Lowest Salary
                </option>

                <option value="TITLE_ASC">
                  Title A-Z
                </option>

              </select>

            </div>

          </div>

          {/* Loading State */}

          {loading ? (

            <div className="grid gap-4 xl:grid-cols-2">

              {Array.from(
                { length: 4 },
                (_, index) => (
                  <JobSkeleton key={index} />
                )
              )}

            </div>

          ) : error ? (

            /* Error State */

            <div
              role="alert"
              className="rounded-xl border border-red-100 bg-white px-6 py-14 text-center"
            >

              <AlertCircle
                size={42}
                className="mx-auto text-red-500"
              />

              <h3 className="mt-4 font-semibold text-slate-900">
                Unable to Load Jobs
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {error}
              </p>

              <button
                type="button"
                onClick={refresh}
                className="mt-5 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Try Again
              </button>

            </div>

          ) : jobs.length === 0 ? (

            /* Empty State */

            <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">

              <SearchX
                size={48}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                No Jobs Found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try adjusting your search or filters
                to find more opportunities.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
              >
                Clear Filters
              </button>

            </div>

          ) : (

            /* Actual Database Jobs */

            <div className="grid gap-4 xl:grid-cols-2">

              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isSaved={savedIds.has(job.id)}
                  isApplied={appliedIds.has(job.id)}
                  savingId={savingId}
                  onToggleSave={handleToggleSave}
                />
              ))}

            </div>

          )}

          {/* Pagination */}

          {!loading &&
            !error &&
            totalPages > 0 && (

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">

                <button
                  type="button"
                  disabled={!hasPreviousPage}
                  onClick={() =>
                    goToPage(page - 1)
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >

                  <ChevronLeft size={16} />

                  Previous

                </button>

                <span className="text-sm text-slate-600">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={!hasNextPage}
                  onClick={() =>
                    goToPage(page + 1)
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >

                  Next

                  <ChevronRight size={16} />

                </button>

              </div>

            )}

        </section>

      </div>

    </div>
  );
}
