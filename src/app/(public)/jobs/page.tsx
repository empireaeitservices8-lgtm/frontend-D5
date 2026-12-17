"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  BadgeCheck,
  ArrowRight,
  SearchX,
  Loader2,
  Clock3,
} from "lucide-react";
import { publicService } from "@/services/publicService";

function PublicJobsContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [specialty, setSpecialty] = useState(
    searchParams.get("specialty") || ""
  );
  const [jobType, setJobType] = useState(searchParams.get("jobType") || "");
  const [workMode, setWorkMode] = useState(searchParams.get("workMode") || "");
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState<Array<Record<string, unknown>>>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await publicService.listJobs({
        search: search.trim() || undefined,
        location: location.trim() || undefined,
        specialty: specialty.trim() || undefined,
        jobType: jobType || undefined,
        workMode: workMode || undefined,
        page,
        limit: 12,
      });
      setJobs(res.jobs);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [search, location, specialty, jobType, workMode, page]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadJobs(), 0);
    return () => window.clearTimeout(id);
  }, [loadJobs]);

  return (
    <div className="min-h-[70vh] bg-[#f8fafc] py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-8 text-white sm:p-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
            D5 Connect Careers
          </span>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Find Healthcare Jobs
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100">
            Browse verified openings across hospitals, clinics, diagnostic
            centers, and medical institutions.
          </p>

          <div className="mt-6 grid gap-3 rounded-2xl bg-white p-3 text-slate-800 md:grid-cols-4">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Role, title, or skill..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div className="relative">
              <MapPin
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="City or state..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <input
              value={specialty}
              onChange={(e) => {
                setSpecialty(e.target.value);
                setPage(1);
              }}
              placeholder="Specialty (e.g. Nursing)"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={jobType}
                onChange={(e) => {
                  setJobType(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs"
              >
                <option value="">All Types</option>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="LOCUM">Locum</option>
              </select>
              <select
                value={workMode}
                onChange={(e) => {
                  setWorkMode(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs"
              >
                <option value="">All Modes</option>
                <option value="ON_SITE">On-site</option>
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm text-slate-600">
            Showing <strong>{jobs.length}</strong> of <strong>{total}</strong>{" "}
            open positions
          </p>
          {(search || location || specialty || jobType || workMode) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setLocation("");
                setSpecialty("");
                setJobType("");
                setWorkMode("");
                setPage(1);
              }}
              className="text-xs font-semibold text-brand-secondary hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
            <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
            Loading healthcare jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
            <SearchX size={42} className="mx-auto text-slate-300" />
            <h2 className="mt-4 text-xl font-semibold text-brand-dark">
              No published jobs match your search
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Try clearing your filters or check back soon for new healthcare
              openings.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => {
              const id = String(job.id);
              const showSalary = Boolean(job.showSalary);
              const salaryMin = Number(job.salaryMin || 0);
              const salaryMax = Number(job.salaryMax || 0);
              const currency = String(job.currency || "INR");
              return (
                <article
                  key={id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                        <Building2 size={22} />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/jobs/${id}`}
                          className="font-semibold text-brand-dark hover:text-brand-secondary"
                        >
                          {String(job.title)}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                          <span>{String(job.employerName)}</span>
                          {Boolean(job.isVerified) && (
                            <BadgeCheck size={14} className="text-emerald-600" />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                        {String(job.specialty)}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                        {String(job.jobType)}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                        {String(job.workMode)}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                      <p className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {String(job.location)}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <BriefcaseBusiness size={14} />
                        {String(job.experience || "Open experience")}
                      </p>
                      {Boolean(job.postedAt) && (
                        <p className="flex items-center gap-1.5">
                          <Clock3 size={14} />
                          Posted{" "}
                          {new Date(String(job.postedAt)).toLocaleDateString(
                            "en-IN"
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-sm font-semibold text-emerald-700">
                      {showSalary && salaryMin > 0
                        ? `${currency} ${salaryMin.toLocaleString("en-IN")}${salaryMax > salaryMin ? ` – ${salaryMax.toLocaleString("en-IN")}` : ""}`
                        : "Competitive Salary"}
                    </span>
                    <Link
                      href={`/jobs/${id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                    >
                      View Details
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublicJobsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-slate-500">
          Loading healthcare jobs...
        </div>
      }
    >
      <PublicJobsContent />
    </Suspense>
  );
}

