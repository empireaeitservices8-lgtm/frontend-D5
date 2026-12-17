
"use client";

import {
  Building2,
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  ArrowRight,
  Clock3,
} from "lucide-react";

import type {
  JobInvitation,
} from "@/types/invitation";

import {
  invitationStatusConfig,
} from "@/types/invitation";

interface InvitationCardProps {
  invitation: JobInvitation;
  onView: (invitation: JobInvitation) => void;
}

export default function InvitationCard({
  invitation,
  onView,
}: InvitationCardProps) {
  const status = invitationStatusConfig[invitation.status];

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(new Date(value));

  return (
    <article
      className={`rounded-2xl border bg-white p-5 transition-all hover:shadow-sm sm:p-6 ${
        !invitation.isRead
          ? "border-emerald-300"
          : "border-slate-200"
      }`}
    >
      {/* Employer and Status */}

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-start gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-brand-secondary">
            <Building2 size={27} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">

              <h3 className="text-lg font-semibold text-brand-dark">
                {invitation.jobTitle}
              </h3>

              {!invitation.isRead && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                  New
                </span>
              )}

            </div>

            <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
              {invitation.employerName}

              {invitation.isVerified && (
                <BadgeCheck
                  size={17}
                  className="text-brand-secondary"
                  aria-label="Demo verified employer"
                />
              )}
            </div>
          </div>

        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
        >
          {status.label}
        </span>

      </div>

      {/* Job Information */}

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-500">

        <span className="flex items-center gap-2">
          <MapPin size={16} />
          {invitation.location}
        </span>

        <span className="flex items-center gap-2">
          <BriefcaseBusiness size={16} />
          {invitation.jobType.replaceAll("_", " ")}
        </span>

        <span className="flex items-center gap-2">
          <CalendarDays size={16} />
          {formatDate(invitation.receivedAt)}
        </span>

      </div>

      {/* Recruiter Message */}

      <div className="mt-5 rounded-xl bg-slate-50 p-4">

        <p className="text-xs font-semibold text-brand-dark">
          Message from recruiter
        </p>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
          {invitation.message}
        </p>

      </div>

      {/* Footer */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">

        <div className="flex items-center gap-2 text-xs text-slate-500">

          <Clock3 size={16} />

          {invitation.status === "PENDING"
            ? `Respond by ${formatDate(invitation.expiresAt)}`
            : invitation.respondedAt
              ? `Responded on ${formatDate(invitation.respondedAt)}`
              : status.label}

        </div>

        <button
          type="button"
          onClick={() => onView(invitation)}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-xs font-semibold text-white hover:bg-brand-secondary"
        >
          View Invitation
          <ArrowRight size={16} />
        </button>

      </div>
    </article>
  );
}
