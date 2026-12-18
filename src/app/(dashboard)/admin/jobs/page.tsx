"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Star,
  CheckCircle2,
  AlertCircle,
  Loader2,
  XCircle,
  Eye,
  Clock,
  ShieldAlert,
  BadgeCheck,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";

type AdminJob = Awaited<
  ReturnType<typeof adminService.listJobs>
>["items"][number];

type AdminModerationLog = Awaited<
  ReturnType<typeof adminService.getJobModerationLogs>
>[number];

type ModalState =
  | { type: "approve"; job: AdminJob; reason: string }
  | { type: "reject"; job: AdminJob; reason: string }
  | {
      type: "moderate";
      job: AdminJob;
      status?: string;
      isFeatured?: boolean;
      reason: string;
      title: string;
    }
  | null;

const statusStyles: Record<string, string> = {
  PENDING_APPROVAL: "border border-amber-200 bg-amber-50 text-amber-800",
  PUBLISHED: "bg-emerald-50 text-emerald-700",
  REJECTED: "border border-red-200 bg-red-50 text-red-700",
  DRAFT: "bg-slate-100 text-slate-700",
  PAUSED: "bg-amber-50 text-amber-700",
  CLOSED: "bg-red-50 text-red-700",
  EXPIRED: "bg-orange-50 text-orange-700",
  ARCHIVED: "bg-slate-100 text-slate-500",
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pendingApprovalCount, setPendingApprovalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [reviewJob, setReviewJob] = useState<AdminJob | null>(null);
  const [reviewLogs, setReviewLogs] = useState<AdminModerationLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [modalError, setModalError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => window.clearTimeout(id);
  }, [search]);

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminService.listJobs({
        search: debouncedSearch.trim() || undefined,
        status: statusFilter || undefined,
        page,
      });
      setJobs(res.items);
      setTotal(res.total);
      setPendingApprovalCount(res.pendingApprovalCount ?? 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadJobs(), 0);
    return () => window.clearTimeout(id);
  }, [loadJobs]);

  async function openReviewModal(job: AdminJob) {
    setReviewJob(job);
    setReviewLogs([]);
    setLoadingLogs(true);
    try {
      const logs = await adminService.getJobModerationLogs(job.id);
      setReviewLogs(logs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load moderation history."
      );
    } finally {
      setLoadingLogs(false);
    }
  }

  async function submitModal() {
    if (!modal || actionId) return;
    setModalError("");

    if (modal.type === "reject" || modal.type === "moderate") {
      if (modal.reason.trim().length < 5) {
        setModalError("Please provide a reason of at least 5 characters.");
        return;
      }
    }

    setActionId(modal.job.id);
    setError("");
    setMessage("");
    try {
      if (modal.type === "approve") {
        await adminService.approveJob(
          modal.job.id,
          modal.reason.trim() || undefined
        );
        setMessage(`Approved and published "${modal.job.title}".`);
      } else if (modal.type === "reject") {
        await adminService.rejectJob(modal.job.id, modal.reason.trim());
        setMessage(`Rejected "${modal.job.title}".`);
      } else {
        await adminService.moderateJob(modal.job.id, {
          status: modal.status,
          isFeatured: modal.isFeatured,
          reason: modal.reason.trim(),
        });
        setMessage(`Moderation saved for "${modal.job.title}".`);
      }

      if (reviewJob?.id === modal.job.id) {
        setReviewJob(null);
      }
      setModal(null);
      await loadJobs();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Unable to complete action."
      );
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Jobs Moderation & Approvals
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review pending job submissions, inspect employer verification, manage
            featured placements, or close policy violations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("PENDING_APPROVAL");
            setPage(1);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
        >
          <Clock size={15} />
          Pending Approval Queue
          <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[11px] font-bold text-white">
            {pendingApprovalCount}
          </span>
        </button>
      </div>

      {/* Quick Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "All Jobs", value: "" },
          {
            label: `Pending Approval (${pendingApprovalCount})`,
            value: "PENDING_APPROVAL",
          },
          { label: "Published", value: "PUBLISHED" },
          { label: "Rejected", value: "REJECTED" },
          { label: "Closed", value: "CLOSED" },
        ].map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value || "all"}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-brand-primary text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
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

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job title, specialty, or employer..."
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
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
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
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
            Loading jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No jobs found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3">Job & Organization</th>
                  <th className="px-4 py-3">Location & Specialty</th>
                  <th className="px-4 py-3">Apps</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-dark">
                        {job.title}
                        {job.isFeatured && (
                          <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            Featured
                          </span>
                        )}
                        {job.approvalType === "MATERIAL_EDIT" &&
                          job.status === "PENDING_APPROVAL" && (
                            <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                              Material Edit
                            </span>
                          )}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{job.employer.organizationName}</span>
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            job.employer.verificationStatus === "VERIFIED"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {job.employer.verificationStatus === "VERIFIED" ? (
                            <BadgeCheck size={11} />
                          ) : (
                            <ShieldAlert size={11} />
                          )}
                          {job.employer.verificationStatus}
                        </span>
                      </p>
                      {job.status === "REJECTED" && job.rejectionReason && (
                        <p className="mt-1 line-clamp-1 text-[11px] text-red-600">
                          Reason: {job.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>{job.specialty}</p>
                      <p className="text-slate-400">
                        {job.city}, {job.state}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-brand-dark">
                      {job.applicationsCount}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          statusStyles[job.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => void openReviewModal(job)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye size={13} />
                          Review
                        </button>

                        {job.status === "PENDING_APPROVAL" && (
                          <>
                            <button
                              type="button"
                              disabled={actionId === job.id}
                              onClick={() => {
                                setModalError("");
                                setModal({
                                  type: "approve",
                                  job,
                                  reason: "",
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <CheckCircle2 size={13} />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={actionId === job.id}
                              onClick={() => {
                                setModalError("");
                                setModal({
                                  type: "reject",
                                  job,
                                  reason: "",
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              <XCircle size={13} />
                              Reject
                            </button>
                          </>
                        )}

                        {job.status === "PUBLISHED" && (
                          <button
                            type="button"
                            disabled={actionId === job.id}
                            onClick={() => {
                              setModalError("");
                              setModal({
                                type: "moderate",
                                job,
                                isFeatured: !job.isFeatured,
                                reason: job.isFeatured
                                  ? "Removed from featured spotlight"
                                  : "Promoted to featured jobs",
                                title: job.isFeatured
                                  ? "Unfeature Published Job"
                                  : "Feature Published Job",
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            <Star size={13} />
                            {job.isFeatured ? "Unfeature" : "Feature"}
                          </button>
                        )}

                        {job.status !== "CLOSED" &&
                          job.status !== "PENDING_APPROVAL" && (
                            <button
                              type="button"
                              disabled={actionId === job.id}
                              onClick={() => {
                                setModalError("");
                                setModal({
                                  type: "moderate",
                                  job,
                                  status: "CLOSED",
                                  reason:
                                    "Listing closed by platform moderation",
                                  title: "Close Job Listing",
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              <XCircle size={13} />
                              Close
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && jobs.length > 0 && (
          <AdminPagination
            page={page}
            totalPages={totalPages}
            total={total}
            itemCount={jobs.length}
            onPageChange={setPage}
          />
        )}
      </div>

      {/* Review & Moderation History Modal */}
      {reviewJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">
                  {reviewJob.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {reviewJob.employer.organizationName} · Employer Verification:{" "}
                  <span className="font-semibold text-brand-dark">
                    {reviewJob.employer.verificationStatus}
                  </span>{" "}
                  · {reviewJob.specialty} · {reviewJob.city}, {reviewJob.state}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewJob(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-700">
              <div className="flex flex-wrap gap-2 text-xs">
                <span
                  className={`rounded-full px-2.5 py-1 font-semibold ${
                    statusStyles[reviewJob.status] || "bg-slate-100 text-slate-700"
                  }`}
                >
                  Status: {reviewJob.status}
                </span>
                {reviewJob.approvalType && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                    Review Type: {reviewJob.approvalType}
                  </span>
                )}
                {reviewJob.submittedAt && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                    Submitted: {new Date(reviewJob.submittedAt).toLocaleString()}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Job Description
                </h3>
                <p className="mt-1 whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-6 text-slate-700">
                  {reviewJob.description}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Moderation History
                </h3>
                <div className="mt-2 space-y-2">
                  {loadingLogs ? (
                    <div className="flex items-center py-4 text-xs text-slate-500">
                      <Loader2 size={16} className="mr-2 animate-spin" />
                      Loading history...
                    </div>
                  ) : reviewLogs.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No moderation logs recorded yet.
                    </p>
                  ) : (
                    reviewLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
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
                        {log.admin && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            Admin: {log.admin.fullName}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {reviewJob.status === "PENDING_APPROVAL" && (
                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setModalError("");
                      setModal({ type: "reject", job: reviewJob, reason: "" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <XCircle size={14} />
                    Reject Submission
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalError("");
                      setModal({ type: "approve", job: reviewJob, reason: "" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={14} />
                    Approve & Publish
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action Confirmation Modal */}
      {modal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-brand-dark">
              {modal.type === "approve"
                ? "Approve Job Submission"
                : modal.type === "reject"
                  ? "Reject Job Submission"
                  : modal.title}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{modal.job.title}</p>

            {modal.type === "approve" &&
              modal.job.employer.verificationStatus !== "VERIFIED" && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  Employer verification status is{" "}
                  {modal.job.employer.verificationStatus}. Approval requires a
                  VERIFIED employer.
                </div>
              )}

            <div className="mt-4">
              <label className="text-xs font-semibold text-slate-700">
                {modal.type === "approve"
                  ? "Approval Note (Optional)"
                  : modal.type === "reject"
                    ? "Rejection Reason * (min 5 characters, visible to Employer)"
                    : "Moderation Reason * (min 5 characters, recorded in audit log)"}
              </label>
              <textarea
                rows={3}
                value={modal.reason}
                onChange={(e) => setModal({ ...modal, reason: e.target.value })}
                placeholder={
                  modal.type === "reject"
                    ? "Explain what must be corrected before resubmission..."
                    : "Enter moderation note..."
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            {modalError && (
              <p className="mt-2 text-xs text-red-600">{modalError}</p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(actionId)}
                onClick={() => setModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(actionId)}
                onClick={() => void submitModal()}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                  modal.type === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : modal.type === "reject" || modal.status === "CLOSED"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-brand-primary hover:bg-brand-secondary"
                }`}
              >
                {actionId && <Loader2 size={14} className="animate-spin" />}
                {modal.type === "approve"
                  ? "Confirm Approval"
                  : modal.type === "reject"
                    ? "Confirm Rejection"
                    : "Save Moderation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

