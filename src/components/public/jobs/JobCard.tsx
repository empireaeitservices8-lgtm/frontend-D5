"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  Bookmark,
  MapPin,
  BriefcaseBusiness,
  BadgeCheck,
  Clock3,
  Stethoscope,
  HeartPulse,
  Pill,
  Microscope,
  UsersRound,
  Building2,
} from "lucide-react";

import type { Job } from "@/types/job";

interface JobCardProps {
  job: Job;
}

const jobTypeLabels = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  LOCUM: "Locum",
};

const workModeLabels = {
  ON_SITE: "On-site",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
};

const specialtyStyles = {
  Nursing: {
    icon: HeartPulse,
    color: "bg-emerald-50 text-emerald-700",
  },
  Doctors: {
    icon: Stethoscope,
    color: "bg-blue-50 text-blue-700",
  },
  Pharmacy: {
    icon: Pill,
    color: "bg-violet-50 text-violet-700",
  },
  Laboratory: {
    icon: Microscope,
    color: "bg-amber-50 text-amber-700",
  },
  "Allied Health": {
    icon: UsersRound,
    color: "bg-cyan-50 text-cyan-700",
  },
  Administration: {
    icon: Building2,
    color: "bg-rose-50 text-rose-700",
  },
};

export default function JobCard({ job }: JobCardProps) {
  const [saved, setSaved] = useState(false);

  const specialty =
    specialtyStyles[
      job.specialty as keyof typeof specialtyStyles
    ] || {
      icon: BriefcaseBusiness,
      color: "bg-slate-100 text-slate-700",
    };

  const Icon = specialty.icon;

  const formatSalary = (amount?: number | null) => {
    const safeAmount =
      typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: job.currency || "INR",
        maximumFractionDigits: 0,
      }).format(safeAmount);
    } catch {
      return `INR ${safeAmount}`;
    }
  };

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:border-emerald-300 hover:shadow-md">

      {/* Card Header */}

      <div className="flex items-start justify-between">

        <div
          className={`flex h-14 w-14 items-center justify-center rounded-xl ${specialty.color}`}
        >
          <Icon size={27} strokeWidth={1.8} />
        </div>

        <button
          type="button"
          onClick={() => setSaved(!saved)}
          aria-label={saved ? "Remove saved job" : "Save job"}
          aria-pressed={saved}
          className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            saved
              ? "border-emerald-200 bg-emerald-50 text-brand-primary"
              : "border-slate-200 text-slate-400 hover:border-emerald-200 hover:text-brand-primary"
          }`}
        >
          <Bookmark
            size={19}
            fill={saved ? "currentColor" : "none"}
          />
        </button>

      </div>

      {/* Job Title */}

      <div className="mt-5">

        <Link
          href={`/jobs/${job.id}`}
          className="text-lg font-bold tracking-tight text-brand-dark transition-colors hover:text-brand-primary"
        >
          {job.title}
        </Link>

        <div className="mt-2 flex items-center gap-1.5">

          <span className="text-sm text-slate-500">
            {job.employerName}
          </span>

          {job.isVerified && (
            <BadgeCheck
              size={17}
              className="shrink-0 text-emerald-600"
              aria-label="Verified employer"
            />
          )}

        </div>

      </div>

      {/* Job Information */}

      <div className="mt-5 space-y-3">

        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <MapPin
            size={17}
            className="shrink-0 text-slate-400"
          />
          {job.location}
        </div>

        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <BriefcaseBusiness
            size={17}
            className="shrink-0 text-slate-400"
          />
          {job.experience} experience
        </div>

        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <Clock3
            size={17}
            className="shrink-0 text-slate-400"
          />
          {job.postedAt}
        </div>

      </div>

      {/* Job Tags */}

      <div className="mt-5 flex flex-wrap gap-2">

        <span className="rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          {jobTypeLabels[job.jobType] || job.jobType || "Full Time"}
        </span>

        <span className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
          {workModeLabels[job.workMode] || job.workMode || "On-site"}
        </span>

      </div>

      {/* Salary */}

      <div className="mt-auto pt-6">

        <div className="border-t border-slate-100 pt-5">

          <p className="text-xs font-medium text-slate-500">
            Estimated salary
          </p>

          <p className="mt-1 text-lg font-bold text-brand-dark">

            {formatSalary(job.salaryMin)} –{" "}
            {formatSalary(job.salaryMax)}

            <span className="ml-1 text-xs font-normal text-slate-500">
              /month
            </span>

          </p>

        </div>

        {/* View Details Button */}

       <Link
  href={`/jobs/${job.id}`}
  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
>
  View Details
  <ArrowRight size={17} />
</Link>

      </div>

    </article>
  );
}