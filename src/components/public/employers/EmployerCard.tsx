
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  Building2,
} from "lucide-react";

import type { Employer } from "@/types/employer";

interface EmployerCardProps {
  employer: Employer;
}

export default function EmployerCard({
  employer,
}: EmployerCardProps) {
  const brandColor = employer.brandColor || "bg-emerald-50 text-emerald-700";
  const isHexColor = brandColor.startsWith("#");

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:border-emerald-300 hover:shadow-md">

      {/* Employer Logo and Verification */}

      <div className="flex items-start justify-between gap-4">

        <div
          className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 ${
            isHexColor ? "" : brandColor
          }`}
          style={
            isHexColor
              ? {
                  backgroundColor: `${brandColor}15`,
                  color: brandColor,
                }
              : undefined
          }
        >

          {employer.logo ? (
            <SafeImage
              src={employer.logo}
              alt={`${employer.name} logo`}
              fill
              sizes="64px"
              className="object-contain p-2"
              fallback={
                <span className="text-xl font-bold">
                  {employer.initials}
                </span>
              }
            />
          ) : (
            <span className="text-xl font-bold">
              {employer.initials}
            </span>
          )}

        </div>

        {employer.isVerified && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">

            <BadgeCheck size={15} />

            Verified

          </span>
        )}

      </div>

      {/* Employer Name */}

      <div className="mt-5">

        <Link
          href={`/employers/${employer.id}`}
          className="text-lg font-bold text-brand-dark transition-colors hover:text-brand-secondary"
        >
          {employer.name}
        </Link>

        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">

          <Building2
            size={16}
            className="shrink-0"
          />

          <span>
            {employer.organizationType}
          </span>

        </div>

      </div>

      {/* Employer Location */}

      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">

        <MapPin
          size={17}
          className="shrink-0 text-brand-secondary"
        />

        <span>
          {employer.location}
        </span>

      </div>

      {/* Recruitment Status */}

      <div className="mb-5 mt-5 rounded-xl bg-slate-50 p-4">

        <div className="flex items-center justify-between gap-3">

          <div className="flex items-center gap-2">

            <BriefcaseBusiness
              size={19}
              className="shrink-0 text-brand-secondary"
            />

            <span className="text-sm font-medium text-slate-600">
              Open Jobs
            </span>

          </div>

          <span className="text-lg font-bold text-brand-primary">
            {employer.openJobs}
          </span>

        </div>

        <div className="mt-3 flex items-center gap-2">

          <span
            className={`h-2 w-2 rounded-full ${
              employer.openJobs > 0
                ? "bg-emerald-500"
                : "bg-slate-400"
            }`}
          />

          <span
            className={`text-xs font-medium ${
              employer.openJobs > 0
                ? "text-emerald-700"
                : "text-slate-500"
            }`}
          >
            {employer.openJobs > 0
              ? "Currently Hiring"
              : "No Active Vacancies"}
          </span>

        </div>

      </div>

      {/* Card Footer */}

      <div className="mt-auto border-t border-slate-100 pt-5">

        <Link
          href={`/employers/${employer.id}`}
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-brand-primary transition-all duration-300 hover:border-brand-primary hover:bg-brand-primary hover:text-white"
        >

          View Profile

          <ArrowRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />

        </Link>

      </div>

    </article>
  );
}
