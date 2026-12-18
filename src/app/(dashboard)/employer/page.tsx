"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  CalendarClock,
  MessageSquare,
  Bell,
  PlusCircle,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  UserCheck,
  Loader2,
  CreditCard,
  BarChart3,
} from "lucide-react";
import {
  employerService,
  type EmployerOverviewDto,
} from "@/services/employerService";

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export default function EmployerOverviewPage() {
  const [data, setData] = useState<EmployerOverviewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOverview() {
    try {
      setLoading(true);
      setError("");
      const overview = await employerService.getOverview();
      setData(overview);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load employer overview."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadOverview(), 0);
    return () => window.clearTimeout(id);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading employer overview...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle size={18} />
          {error || "Unable to load employer overview."}
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          className="mt-4 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const membership = data.membership;
  const expiryText = membership?.endsAt
    ? new Date(membership.endsAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No active expiry";
  const jobQuotaText = !membership?.hasActivePlan
    ? "No active plan"
    : membership.isUnlimitedJobPosts
      ? "Unlimited postings"
      : `${membership.jobPostsRemaining ?? 0} of ${membership.jobPostLimit} remaining (${membership.jobPostsReserved} pending)`;

  const statCards = [
    {
      label: "Active Jobs",
      value: data.stats.publishedJobs,
      sub: `${data.stats.pendingApprovalJobs ?? 0} pending approval · ${data.stats.rejectedJobs ?? 0} rejected`,
      icon: BriefcaseBusiness,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Total Applicants",
      value: data.stats.totalApplications,
      sub: `${data.stats.applicationsLast7Days ?? 0} in last 7 days · ${data.stats.underReviewApplications} under review`,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Shortlisted & Hired",
      value: data.stats.shortlistedCandidates,
      sub: `${data.stats.selectedCandidates} hired / selected`,
      icon: UserCheck,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Upcoming Interviews",
      value: data.stats.upcomingInterviews,
      sub: `${data.stats.totalInterviews ?? 0} total · ${data.stats.unreadMessages} unread msgs`,
      icon: CalendarClock,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  const verificationColors: Record<string, string> = {
    VERIFIED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    UNDER_REVIEW: "bg-blue-50 text-blue-700 border-blue-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            {data.organizationName || "Employer Dashboard"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {data.contactName}. Track postings, candidates, and
            scheduled interviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/employer/verification"
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
              verificationColors[data.verificationStatus] ||
              verificationColors.PENDING
            }`}
          >
            <ShieldCheck size={15} />
            Verification: {data.verificationStatus.replace("_", " ")}
          </Link>

          <Link
            href="/employer/post-job"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
          >
            <PlusCircle size={17} />
            Post a Job
          </Link>
        </div>
      </div>

      {/* Primary KPIs */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
              >
                <Icon size={22} />
              </div>
              <p className="mt-4 text-xs font-medium text-slate-500">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-brand-dark">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Secondary Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/employer/membership"
          className="rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500">Membership & Expiry</p>
            <CreditCard size={16} className="text-brand-secondary" />
          </div>
          <p className="mt-1 text-base font-semibold text-brand-dark">
            {membership?.hasActivePlan
              ? membership.planName || "Active Plan"
              : "No Active Plan"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Expiry: {expiryText}
          </p>
        </Link>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Remaining Job Quota</p>
          <p className="mt-1 text-base font-semibold text-emerald-700">
            {jobQuotaText}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Pending Approval: {data.stats.pendingApprovalJobs ?? 0} · Rejected:{" "}
            {data.stats.rejectedJobs ?? 0}
          </p>
        </div>
        <Link
          href="/employer/messages"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Unread Messages</p>
            <p className="mt-1 text-lg font-semibold text-brand-dark">
              {data.stats.unreadMessages}
            </p>
          </div>
          <MessageSquare size={20} className="text-brand-secondary" />
        </Link>
        <Link
          href="/employer/notifications"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Unread Notifications</p>
            <p className="mt-1 text-lg font-semibold text-brand-dark">
              {data.stats.unreadNotifications}
            </p>
          </div>
          <Bell size={20} className="text-brand-secondary" />
        </Link>
      </section>

      {/* Weekly Application Statistics */}
      {data.weeklyApplications && data.weeklyApplications.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
                <BarChart3 size={19} className="text-brand-secondary" />
                Weekly Application Statistics
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Real candidate applications received across the past 4 weeks ({data.stats.applicationsLast7Days ?? 0} in the last 7 days).
              </p>
            </div>
            <Link
              href="/employer/analytics"
              className="text-xs font-semibold text-brand-secondary hover:underline"
            >
              View Analytics
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(() => {
              const maxCount = Math.max(
                1,
                ...data.weeklyApplications.map((w) => w.count)
              );
              return data.weeklyApplications.map((week) => {
                const heightPct = Math.round((week.count / maxCount) * 100);
                return (
                  <div
                    key={week.label}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                  >
                    <div className="flex h-20 items-end">
                      <div
                        className="w-full rounded-md bg-brand-secondary transition-all"
                        style={{ height: `${Math.max(8, heightPct)}%` }}
                      />
                    </div>
                    <p className="mt-2 text-lg font-semibold text-brand-dark">
                      {week.count}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {week.label}
                    </p>
                  </div>
                );
              });
            })()}
          </div>
        </section>
      )}

      {/* Distribution Bars */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-dark">
              Job Portfolio Status
            </h2>
            <Link
              href="/employer/jobs"
              className="text-xs font-semibold text-brand-secondary hover:underline"
            >
              Manage Jobs
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {[
              "PUBLISHED",
              "PENDING_APPROVAL",
              "REJECTED",
              "DRAFT",
              "PAUSED",
              "CLOSED",
            ].map((status) => {
              const count = data.jobStatusDistribution[status] || 0;
              const pct =
                data.stats.totalJobs > 0
                  ? Math.round((count / data.stats.totalJobs) * 100)
                  : 0;
              return (
                <div key={status}>
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>{status.replace(/_/g, " ")}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-brand-secondary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-dark">
              Application Pipeline
            </h2>
            <Link
              href="/employer/analytics"
              className="text-xs font-semibold text-brand-secondary hover:underline"
            >
              Full Analytics
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {[
              "SUBMITTED",
              "UNDER_REVIEW",
              "SHORTLISTED",
              "INTERVIEW_SCHEDULED",
              "SELECTED",
              "REJECTED",
            ].map((status) => {
              const count = data.applicationStatusDistribution[status] || 0;
              const pct =
                data.stats.totalApplications > 0
                  ? Math.round((count / data.stats.totalApplications) * 100)
                  : 0;
              return (
                <div key={status}>
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>{status.replace(/_/g, " ")}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-brand-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Applications & Upcoming Interviews */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-dark">
              Recent Applications
            </h2>
            <Link
              href="/employer/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-secondary hover:underline"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

          {data.recentApplications.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {data.recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-brand-dark">
                      {app.candidateName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {app.candidateDesignation} · {app.jobTitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    {app.status.replace(/_/g, " ")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No candidate applications received yet.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-brand-dark">
              Upcoming Interviews
            </h2>
            <Link
              href="/employer/interviews"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-secondary hover:underline"
            >
              Manage Interviews
              <ArrowRight size={14} />
            </Link>
          </div>

          {data.upcomingInterviews.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100">
              {data.upcomingInterviews.map((iv) => (
                <div
                  key={iv.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-brand-dark">
                      {iv.candidateName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {iv.jobTitle} · {iv.mode}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-medium text-brand-dark">
                      {formatDateTime(iv.scheduledAt)}
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      <CheckCircle2 size={11} className="mr-1 inline" />
                      {iv.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              No upcoming interviews scheduled.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

