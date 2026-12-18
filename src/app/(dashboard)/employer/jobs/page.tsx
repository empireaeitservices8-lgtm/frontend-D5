"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  PlusCircle,
  Search,
  Edit3,
  Pause,
  Play,
  Archive,
  XCircle,
  Trash2,
  Eye,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  RotateCcw,
  History,
  ShieldAlert,
  BadgeCheck,
} from "lucide-react";
import {
  employerService,
  type EmployerJobDto,
  type EmployerProfileDto,
} from "@/services/employerService";
import {
  billingService,
  type PlanEntitlementsDto,
} from "@/services/billingService";

const statusBadges: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  PENDING_APPROVAL: "border border-amber-200 bg-amber-50 text-amber-800",
  REJECTED: "border border-red-200 bg-red-50 text-red-700",
  PUBLISHED: "bg-emerald-50 text-emerald-700",
  PAUSED: "bg-amber-50 text-amber-700",
  CLOSED: "bg-red-50 text-red-700",
  EXPIRED: "bg-orange-50 text-orange-700",
  ARCHIVED: "bg-slate-100 text-slate-500",
};

const statusLabels: Record<string, string> = {
  DRAFT: "Draft",
  PENDING_APPROVAL: "Pending Approval",
  REJECTED: "Rejected",
  PUBLISHED: "Published",
  PAUSED: "Paused",
  CLOSED: "Closed",
  EXPIRED: "Expired",
  ARCHIVED: "Archived",
};

type JobStatisticsState = {
  totalJobs: number;
  draftJobs: number;
  pendingApprovalJobs: number;
  rejectedJobs: number;
  publishedJobs: number;
  pausedJobs: number;
  closedJobs: number;
  expiredJobs: number;
  archivedJobs: number;
  urgentJobs: number;
};

type JobModerationLogItem = Awaited<
  ReturnType<typeof employerService.getJobModerationLogs>
>[number];

export default function EmployerManageJobsPage() {
  const [jobs, setJobs] = useState<EmployerJobDto[]>([]);
  const [stats, setStats] = useState<Partial<JobStatisticsState>>({});
  const [profile, setProfile] = useState<EmployerProfileDto | null>(null);
  const [entitlements, setEntitlements] = useState<PlanEntitlementsDto | null>(
    null
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [previewJob, setPreviewJob] = useState<EmployerJobDto | null>(null);
  const [historyJob, setHistoryJob] = useState<EmployerJobDto | null>(null);
  const [historyLogs, setHistoryLogs] = useState<JobModerationLogItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      const [jobsRes, statsRes, profRes, subRes] = await Promise.all([
        employerService.listJobs({
          search: search.trim() || undefined,
          status: statusFilter || undefined,
          page,
          limit: 12,
        }),
        employerService.getJobStatistics(),
        employerService.getProfile().catch(() => null),
        billingService.getMySubscription().catch(() => null),
      ]);
      setJobs(jobsRes.jobs);
      setTotalPages(Math.max(1, jobsRes.totalPages));
      setStats(statsRes);
      setProfile(profRes);
      setEntitlements(subRes?.entitlements ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadJobs(), 0);
    return () => window.clearTimeout(id);
  }, [loadJobs]);

  async function handleSubmitForApproval(job: EmployerJobDto) {
    if (actionId) return;
    setActionId(job.id);
    setError("");
    setMessage("");
    try {
      await employerService.submitJob(job.id);
      await loadJobs();
      setMessage("Your job has been submitted for Admin approval.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit job for Admin approval."
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleWithdrawSubmission(job: EmployerJobDto) {
    if (actionId) return;
    setActionId(job.id);
    setError("");
    setMessage("");
    try {
      await employerService.withdrawJobSubmission(job.id);
      await loadJobs();
      setMessage(
        "Submission withdrawn. Reserved posting quota has been released."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to withdraw submission."
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleOpenHistory(job: EmployerJobDto) {
    setHistoryJob(job);
    setHistoryLogs([]);
    setLoadingHistory(true);
    try {
      const logs = await employerService.getJobModerationLogs(job.id);
      setHistoryLogs(logs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load job moderation history."
      );
    } finally {
      setLoadingHistory(false);
    }
  }

  async function handleStatusAction(
    jobId: string,
    action: "pause" | "reopen" | "close" | "archive"
  ) {
    if (actionId) return;
    setActionId(jobId);
    setError("");
    setMessage("");
    try {
      await employerService.changeJobStatus(jobId, action);
      await loadJobs();
      setMessage(`Job updated (${action}) successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Unable to ${action} job.`
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(job: EmployerJobDto) {
    if (!window.confirm(`Delete draft job "${job.title}" permanently?`)) return;
    if (actionId) return;
    setActionId(job.id);
    setError("");
    setMessage("");
    try {
      await employerService.deleteJob(job.id);
      await loadJobs();
      setMessage("Draft job deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete job.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Manage Jobs
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Save drafts, submit for Admin approval, monitor review feedback, and
            manage live job postings.
          </p>
        </div>

        <Link
          href="/employer/post-job"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <PlusCircle size={18} />
          Post a Job
        </Link>
      </div>

      {/* Organization Verification & Quota Strip */}
      {profile && (
        <div className="grid gap-3 md:grid-cols-2">
          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
              profile.verificationStatus === "VERIFIED"
                ? "border-emerald-200 bg-emerald-50/60 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            {profile.verificationStatus === "VERIFIED" ? (
              <BadgeCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <ShieldAlert size={17} className="mt-0.5 shrink-0 text-amber-600" />
            )}
            <div>
              <p className="font-semibold">
                Organization Verification: {profile.verificationStatus}
              </p>
              <p className="mt-0.5">
                {profile.verificationStatus === "VERIFIED"
                  ? "Verified organization — eligible to submit jobs for Admin approval."
                  : "Draft creation is open, but Admin approval submissions are blocked until verification is VERIFIED."}{" "}
                {profile.verificationStatus !== "VERIFIED" && (
                  <Link
                    href="/employer/verification"
                    className="font-semibold underline"
                  >
                    Open Verification
                  </Link>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
            <div>
              <p className="font-semibold text-brand-dark">
                {entitlements?.hasActivePlan
                  ? `${entitlements.planName} Plan`
                  : "No Active Employer Subscription"}
              </p>
              <p className="mt-0.5 text-slate-500">
                {entitlements?.hasActivePlan
                  ? entitlements.isUnlimitedJobPosts
                    ? "Unlimited job postings enabled"
                    : `${entitlements.jobPostsRemaining ?? 0} remaining (${entitlements.jobPostsReserved} reserved, ${entitlements.jobPostsUsed} used of ${entitlements.jobPostLimit})`
                  : "Activate an Employer plan to submit jobs for approval."}
              </p>
            </div>
            <Link
              href="/employer/membership"
              className="shrink-0 font-semibold text-brand-secondary underline"
            >
              Membership
            </Link>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {[
          { label: "Total Jobs", value: stats.totalJobs ?? 0 },
          { label: "Published", value: stats.publishedJobs ?? 0 },
          { label: "Pending Approval", value: stats.pendingApprovalJobs ?? 0 },
          { label: "Rejected", value: stats.rejectedJobs ?? 0 },
          { label: "Drafts", value: stats.draftJobs ?? 0 },
          {
            label: "Paused / Closed",
            value: (stats.pausedJobs ?? 0) + (stats.closedJobs ?? 0),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="mt-1 text-2xl font-semibold text-brand-dark">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search jobs by title, specialty, or city..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <select
          aria-label="Filter jobs by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="PENDING_APPROVAL">Pending Approval</option>
          <option value="PUBLISHED">Published</option>
          <option value="REJECTED">Rejected</option>
          <option value="DRAFT">Draft</option>
          <option value="PAUSED">Paused</option>
          <option value="CLOSED">Closed</option>
          <option value="EXPIRED">Expired</option>
          <option value="ARCHIVED">Archived</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Job List */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
          Loading your job postings...
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <BriefcaseBusiness
            size={38}
            className="mx-auto text-brand-secondary"
          />
          <h2 className="mt-4 text-xl font-semibold text-brand-dark">
            No job postings found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Create your first healthcare job posting to start receiving
            applications.
          </p>
          <Link
            href="/employer/post-job"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
          >
            <PlusCircle size={17} />
            Post a Job
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-brand-dark">
                    {job.title}
                  </h2>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusBadges[job.status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {statusLabels[job.status] || job.status}
                  </span>
                  {job.approvalType === "MATERIAL_EDIT" &&
                    (job.status === "PENDING_APPROVAL" ||
                      job.status === "REJECTED") && (
                      <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                        Material Edit Review
                      </span>
                    )}
                  {job.isUrgent && (
                    <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700">
                      Urgent
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {job.specialty} · {job.city}, {job.state} · {job.jobType} (
                  {job.workMode}) · {job.vacancies} vacancies
                </p>
                {job.status === "PENDING_APPROVAL" && (
                  <p className="mt-2 text-xs text-amber-700">
                    Waiting for Admin approval before becoming visible on the public job board.
                  </p>
                )}
                {job.status === "REJECTED" && job.rejectionReason && (
                  <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <span className="font-semibold">Admin Rejection Reason:</span>{" "}
                    {job.rejectionReason}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewJob(job)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye size={14} />
                  Preview
                </button>

                <button
                  type="button"
                  onClick={() => void handleOpenHistory(job)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <History size={14} />
                  History
                </button>

                <Link
                  href={`/employer/applications?jobId=${encodeURIComponent(job.id)}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Users size={14} />
                  Applications
                </Link>

                {job.status !== "PENDING_APPROVAL" &&
                  job.status !== "ARCHIVED" && (
                    <Link
                      href={`/employer/jobs/${job.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 size={14} />
                      Edit
                    </Link>
                  )}

                {(job.status === "DRAFT" || job.status === "REJECTED") && (
                  <button
                    type="button"
                    disabled={
                      actionId === job.id ||
                      profile?.verificationStatus !== "VERIFIED"
                    }
                    title={
                      profile?.verificationStatus !== "VERIFIED"
                        ? "Organization verification must be VERIFIED before submitting for Admin approval."
                        : undefined
                    }
                    onClick={() => void handleSubmitForApproval(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={14} />
                    {job.status === "REJECTED"
                      ? "Resubmit for Approval"
                      : "Submit for Approval"}
                  </button>
                )}

                {job.status === "PENDING_APPROVAL" && (
                  <button
                    type="button"
                    disabled={actionId === job.id}
                    onClick={() => void handleWithdrawSubmission(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <RotateCcw size={14} />
                    Withdraw Submission
                  </button>
                )}

                {job.status === "PUBLISHED" && (
                  <button
                    type="button"
                    disabled={actionId === job.id}
                    onClick={() => void handleStatusAction(job.id, "pause")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <Pause size={14} />
                    Pause
                  </button>
                )}

                {job.status === "PAUSED" && job.publishedAt && (
                  <button
                    type="button"
                    disabled={actionId === job.id}
                    onClick={() => void handleStatusAction(job.id, "reopen")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    <Play size={14} />
                    Reopen
                  </button>
                )}

                {(job.status === "PUBLISHED" || job.status === "PAUSED") && (
                  <button
                    type="button"
                    disabled={actionId === job.id}
                    onClick={() => void handleStatusAction(job.id, "close")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={14} />
                    Close
                  </button>
                )}

                {job.status !== "ARCHIVED" && job.status !== "DRAFT" && (
                  <button
                    type="button"
                    disabled={actionId === job.id}
                    onClick={() => void handleStatusAction(job.id, "archive")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Archive size={14} />
                    Archive
                  </button>
                )}

                {job.status === "DRAFT" && (
                  <button
                    type="button"
                    disabled={actionId === job.id}
                    onClick={() => void handleDelete(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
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

      {/* Preview Modal */}
      {previewJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">
                  {previewJob.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {previewJob.specialty} · {previewJob.city}, {previewJob.state}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewJob(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm text-slate-700">
              <div>
                <h3 className="font-semibold text-brand-dark">Description</h3>
                <p className="mt-1 whitespace-pre-line leading-6">
                  {previewJob.description}
                </p>
              </div>
              {previewJob.responsibilities.length > 0 && (
                <div>
                  <h3 className="font-semibold text-brand-dark">
                    Responsibilities
                  </h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {previewJob.responsibilities.map((r) => (
                      <li key={r.id}>{r.description}</li>
                    ))}
                  </ul>
                </div>
              )}
              {previewJob.skills.length > 0 && (
                <div>
                  <h3 className="font-semibold text-brand-dark">Skills</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {previewJob.skills.map((s) => (
                      <span
                        key={s.id}
                        className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Moderation History Modal */}
      {historyJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-brand-dark">
                  Approval & Moderation History
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {historyJob.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryJob(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {loadingHistory ? (
                <div className="flex items-center justify-center py-8 text-xs text-slate-500">
                  <Loader2 size={18} className="mr-2 animate-spin" />
                  Loading moderation history...
                </div>
              ) : historyLogs.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No moderation events recorded yet for this job.
                </p>
              ) : (
                historyLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-brand-dark">
                        {log.action}
                        {log.previousStatus && log.newStatus
                          ? ` (${log.previousStatus} -> ${log.newStatus})`
                          : ""}
                      </span>
                      <span className="text-slate-400">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">{log.reason}</p>
                    {log.admin?.fullName && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Reviewed by: {log.admin.fullName}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

