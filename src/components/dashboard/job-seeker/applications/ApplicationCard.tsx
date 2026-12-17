
"use client";

import Link from "next/link";

import {
  Building2,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  Eye,
} from "lucide-react";

import type {
  JobApplication,
} from "@/types/jobApplication";

import ApplicationStatusBadge from "./ApplicationStatusBadge";

interface ApplicationCardProps {
  application: JobApplication;
  onView: (application: JobApplication) => void;
}

export default function ApplicationCard({
  application,
  onView,
}: ApplicationCardProps) {
  const appliedDate = new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(new Date(application.appliedAt));

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-200 hover:shadow-sm sm:p-6">

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex min-w-0 items-start gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-brand-secondary">
            <Building2 size={26} />
          </div>

          <div className="min-w-0">
            <Link
              href={`/jobs/${application.jobId}`}
              className="text-lg font-semibold text-brand-dark hover:text-brand-secondary"
            >
              {application.jobTitle}
            </Link>

            <p className="mt-1 text-sm text-slate-500">
              {application.employerName}
            </p>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">

              <span className="flex items-center gap-2">
                <MapPin size={15} />
                {application.location}
              </span>

              <span className="flex items-center gap-2">
                <CalendarDays size={15} />
                Applied on {appliedDate}
              </span>

            </div>
          </div>
        </div>

        <ApplicationStatusBadge
          status={application.status}
        />

      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

        <p className="text-xs text-slate-400">
          ID: {application.id.slice(0, 8).toUpperCase()}
        </p>

        <div className="flex flex-wrap gap-3">

          <Link
            href={`/jobs/${application.jobId}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            View Job
            <ArrowUpRight size={15} />
          </Link>

          <button
            type="button"
            onClick={() => onView(application)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-secondary"
          >
            <Eye size={16} />
            Application Details
          </button>

        </div>
      </div>

    </article>
  );
}
