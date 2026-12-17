"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  Bookmark,
  BriefcaseBusiness,
  ClipboardList,
  Search,
  SearchX,
  ArrowRight,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  Building2,
  MapPin,
  Trash2,
  AlertCircle,
} from "lucide-react";

import {
  savedJobService,
  type SavedJobEntry,
} from "@/services/savedJobService";
import { applicationService } from "@/services/applicationService";
import { formatJobSalary } from "@/lib/jobFormatters";
import type { ApplyJobPayload } from "@/types/jobApplication";
import ApplyJobModal from "../jobs/ApplyJobModal";

const PAGE_SIZE = 6;

export default function SavedJobs({
  preview = false,
}: {
  preview?: boolean;
}) {
  const basePath = preview ? "/dev-preview/job-seeker" : "/job-seeker";

  const [items, setItems] = useState<SavedJobEntry[]>([]);
  const [summary, setSummary] = useState({
    totalSaved: 0,
    alreadyApplied: 0,
    notApplied: 0,
  });
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("");
  const [sort, setSort] = useState("RECENTLY_SAVED");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<SavedJobEntry | null>(
    null
  );

  const loadSaved = useCallback(async () => {
    try {
      setError("");
      const data = await savedJobService.listSavedJobs({
        search: search.trim() || undefined,
        jobType: jobType || undefined,
        sort,
        page,
        limit: PAGE_SIZE,
      });
      setItems(data.items);
      setTotal(data.total);
      setTotalPages(Math.max(1, data.totalPages));
      setSummary(data.summary);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load saved jobs"
      );
    } finally {
      setLoading(false);
    }
  }, [search, jobType, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadSaved();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadSaved]);

  async function handleRemoveSaved(jobId: string) {
    try {
      await savedJobService.removeSavedJob(jobId);
      setMessage("Job removed from your saved list.");
      await loadSaved();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to remove saved job"
      );
    }
  }

  async function handleApplication(payload: ApplyJobPayload) {
    await applicationService.applyForJob(payload);
    setMessage(
      "Application submitted successfully. Track it in My Applications."
    );
    await loadSaved();
  }

  const stats = [
    {
      label: "Total Saved Jobs",
      value: summary.totalSaved,
      icon: Bookmark,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Not Yet Applied",
      value: summary.notApplied,
      icon: BriefcaseBusiness,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Already Applied",
      value: summary.alreadyApplied,
      icon: ClipboardList,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Saved Jobs
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your bookmarked healthcare opportunities and apply directly.
          </p>
        </div>

        <Link
          href={`${basePath}/jobs`}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <BriefcaseBusiness size={18} />
          Explore More Jobs
        </Link>
      </div>

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={20} className="shrink-0" />
          <span className="flex-1">{message}</span>
          <button type="button" onClick={() => setMessage("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={23} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-3xl font-semibold text-brand-dark">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {summary.totalSaved > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px]">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Search size={18} className="shrink-0 text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search saved jobs..."
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <select
              value={jobType}
              onChange={(e) => {
                setJobType(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
            >
              <option value="">All Job Types</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="LOCUM">Locum</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
            >
              <option value="RECENTLY_SAVED">Recently Saved</option>
              <option value="LATEST">Latest Posted</option>
              <option value="SALARY_HIGH">Highest Salary</option>
              <option value="TITLE_ASC">Job Title A–Z</option>
            </select>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Showing {items.length} of {total} saved jobs
          </p>
        </section>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : items.length > 0 ? (
        <section className="grid gap-5 md:grid-cols-2">
          {items.map((entry) => (
            <article
              key={entry.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                      <Building2 size={22} />
                    </div>
                    <div>
                      <Link
                        href={`/job-seeker/jobs/${entry.jobId}`}
                        className="text-base font-semibold text-brand-dark hover:text-brand-secondary"
                      >
                        {entry.job.title}
                      </Link>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {entry.job.employerName}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label="Remove saved job"
                    onClick={() => handleRemoveSaved(entry.jobId)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {entry.job.location}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                    {entry.job.specialty}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      entry.canApply
                        ? "bg-blue-50 text-blue-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {entry.canApply ? "Accepting Applications" : "Closed / Unavailable"}
                  </span>
                </div>

                <p className="mt-3 text-sm font-semibold text-emerald-700">
                  {formatJobSalary(entry.job)}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <Link
                  href={`/job-seeker/jobs/${entry.jobId}`}
                  className="text-xs font-semibold text-slate-600 hover:text-brand-primary"
                >
                  View Job Details
                </Link>

                {entry.isApplied ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={15} />
                    Applied
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!entry.canApply}
                    onClick={() => setSelectedEntry(entry)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Apply Now
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">
            {summary.totalSaved === 0 ? (
              <Bookmark size={38} strokeWidth={1.5} />
            ) : (
              <SearchX size={38} strokeWidth={1.5} />
            )}
          </div>
          <h2 className="mt-5 text-xl font-semibold text-brand-dark">
            {summary.totalSaved === 0
              ? "No saved jobs yet"
              : "No matching saved jobs"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Bookmark healthcare openings from Find Jobs to review and apply
            later.
          </p>
          <Link
            href={`${basePath}/jobs`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
          >
            Explore Jobs
            <ArrowRight size={18} />
          </Link>
        </section>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-xl border border-slate-200 bg-white p-3 disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-slate-200 bg-white p-3 disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {selectedEntry && (
        <ApplyJobModal
          job={{
            id: selectedEntry.job.id,
            title: selectedEntry.job.title,
            employerName: selectedEntry.job.employerName,
            location: selectedEntry.job.location,
            jobType: selectedEntry.job.jobType,
          }}
          onClose={() => setSelectedEntry(null)}
          onSubmit={handleApplication}
        />
      )}
    </div>
  );
}
