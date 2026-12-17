
"use client";

import Link from "next/link";

import {
  Building2,
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  Clock3,
  Bookmark,
  ArrowUpRight,
  CheckCircle2,
  Wallet,
} from "lucide-react";

import type { Job } from "@/types/job";

interface DashboardJobCardProps {
  job: Job;
  isSaved: boolean;
  isApplied: boolean;
  onSave: (jobId: string) => void;
  onApply: (job: Job) => void;
}

export default function DashboardJobCard({
  job,
  isSaved,
  isApplied,
  onSave,
  onApply,
}: DashboardJobCardProps) {
  const formatSalary = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: job.currency || "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-200 hover:shadow-sm">

      {/* Employer Information */}

      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
          <Building2 size={24} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-medium text-slate-600">
              {job.employerName}
            </p>

            {job.isVerified && (
              <BadgeCheck
                size={17}
                className="shrink-0 text-emerald-600"
                aria-label="Verified employer"
              />
            )}
          </div>

          <p className="mt-1 text-xs text-slate-400">
            {job.specialty}
          </p>
        </div>

        <button
          type="button"
          aria-label={isSaved ? "Unsave job" : "Save job"}
          aria-pressed={isSaved}
          onClick={() => onSave(job.id)}
          className={`rounded-xl border p-2.5 transition-colors ${
            isSaved
              ? "border-emerald-200 bg-emerald-50 text-brand-secondary"
              : "border-slate-200 text-slate-400 hover:text-brand-secondary"
          }`}
        >
          <Bookmark
            size={19}
            fill={isSaved ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Job Title */}

      <Link
        href={`/jobs/${job.id}`}
        className="mt-5 text-lg font-semibold text-brand-dark hover:text-brand-secondary"
      >
        {job.title}
      </Link>

      <div className="mt-4 grid gap-3 text-xs text-slate-500 sm:grid-cols-2">
        <span className="flex items-center gap-2">
          <MapPin size={16} />
          {job.location}
        </span>

        <span className="flex items-center gap-2">
          <BriefcaseBusiness size={16} />
          {job.experience}
        </span>

        <span className="flex items-center gap-2">
          <Clock3 size={16} />
          {job.jobType.replaceAll("_", " ")}
        </span>

        <span className="flex items-center gap-2">
          <Building2 size={16} />
          {job.workMode.replaceAll("_", " ")}
        </span>
      </div>

      {/* Salary */}

      <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-brand-dark">
        <Wallet
          size={18}
          className="text-brand-secondary"
        />

        {formatSalary(job.salaryMin)} –{" "}
        {formatSalary(job.salaryMax)}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-brand-secondary">
          {job.specialty}
        </span>

        {job.isFeatured && (
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
            Featured
          </span>
        )}
      </div>

      {/* Job Actions */}

      <div className="mt-auto pt-5">
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
          <Link
            href={`/jobs/${job.id}`}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            View Details
            <ArrowUpRight size={15} />
          </Link>

          <button
            type="button"
            disabled={isApplied}
            onClick={() => onApply(job)}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold ${
              isApplied
                ? "bg-emerald-50 text-emerald-700"
                : "bg-brand-primary text-white hover:bg-brand-secondary"
            }`}
          >
            {isApplied && <CheckCircle2 size={16} />}

            {isApplied ? "Applied" : "Apply Now"}
          </button>
        </div>
      </div>
    </article>
  );
}
