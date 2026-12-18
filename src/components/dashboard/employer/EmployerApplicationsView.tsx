"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Download,
  CalendarPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BadgeCheck,
  FileText,
  Save,
  X,
  MessageCircle,
  Star,
} from "lucide-react";
import {
  employerService,
  type EmployerApplicationSummary,
  type EmployerJobDto,
} from "@/services/employerService";
import { messageService } from "@/services/messageService";
import { ApiError } from "@/lib/api";

const statusColors: Record<string, string> = {
  SUBMITTED: "bg-blue-50 text-blue-700",
  UNDER_REVIEW: "bg-indigo-50 text-indigo-700",
  SHORTLISTED: "bg-emerald-50 text-emerald-700",
  INTERVIEW_SCHEDULED: "bg-purple-50 text-purple-700",
  SELECTED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-50 text-red-700",
  WITHDRAWN: "bg-slate-100 text-slate-600",
};

export default function EmployerApplicationsView({
  initialJobId = "",
  initialStatus = "",
  heading = "Applications",
  subtitle = "Review applicants, inspect verified credentials, update hiring stages, and schedule interviews.",
}: {
  initialJobId?: string;
  initialStatus?: string;
  heading?: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const [applications, setApplications] = useState<
    EmployerApplicationSummary[]
  >([]);
  const [jobs, setJobs] = useState<EmployerJobDto[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [jobId, setJobId] = useState(initialJobId);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Awaited<
    ReturnType<typeof employerService.getApplicationById>
  > | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [notesDraft, setNotesDraft] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [updating, setUpdating] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const [chatNeedsPlan, setChatNeedsPlan] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Interview modal state
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [ivMode, setIvMode] = useState<"ONLINE" | "IN_PERSON">("ONLINE");
  const [ivDateTime, setIvDateTime] = useState("");
  const [ivDuration, setIvDuration] = useState("45");
  const [ivLocation, setIvLocation] = useState("");
  const [ivLink, setIvLink] = useState("");
  const [ivInstructions, setIvInstructions] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadList = useCallback(async () => {
    try {
      setLoading(true);
      const [appsRes, jobsRes] = await Promise.all([
        employerService.listApplications({
          jobId: jobId || undefined,
          status: statusFilter || undefined,
          search: search.trim() || undefined,
          limit: 50,
        }),
        employerService.listJobs({ limit: 50 }),
      ]);
      setApplications(appsRes.items);
      setStats(appsRes.statistics);
      setJobs(jobsRes.jobs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, [jobId, statusFilter, search]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadList(), 0);
    return () => window.clearTimeout(id);
  }, [loadList]);

  async function openDetail(id: string) {
    setSelectedId(id);
    setLoadingDetail(true);
    setError("");
    try {
      const d = await employerService.getApplicationById(id);
      setDetail(d);
      setNotesDraft(d.employerNotes || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load candidate application."
      );
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleStatusTransition(nextStatus: string) {
    if (!detail || updating) return;
    setUpdating(true);
    setError("");
    setMessage("");
    try {
      await employerService.updateApplicationStatus(detail.id, {
        status: nextStatus,
        note: statusNote.trim() || undefined,
      });
      setStatusNote("");
      await Promise.all([openDetail(detail.id), loadList()]);
      setMessage(`Application moved to ${nextStatus.replace(/_/g, " ")}.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update application status."
      );
    } finally {
      setUpdating(false);
    }
  }

  async function handleSaveNotes() {
    if (!detail || updating) return;
    setUpdating(true);
    setError("");
    setMessage("");
    try {
      await employerService.updateApplicationNotes(detail.id, notesDraft);
      setMessage("Internal employer notes saved.");
      await openDetail(detail.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save notes.");
    } finally {
      setUpdating(false);
    }
  }

  async function handleDownloadResume(
    appId: string,
    fileName?: string,
    preview = false
  ) {
    setError("");
    try {
      const blob = await employerService.downloadApplicationResume(
        appId,
        preview
      );
      const url = URL.createObjectURL(blob);
      if (preview) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || "candidate-resume.pdf";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to download resume."
      );
    }
  }

  async function handleDownloadCredential(
    appId: string,
    docId: string,
    fileName?: string,
    preview = false
  ) {
    setError("");
    try {
      const blob = await employerService.downloadApplicationCredential(
        appId,
        docId,
        preview
      );
      const url = URL.createObjectURL(blob);
      if (preview) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || "candidate-credential";
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download candidate credential."
      );
    }
  }

  async function handleMessageCandidate() {
    if (!detail?.candidate?.userId || startingChat) return;
    setStartingChat(true);
    setError("");
    setChatNeedsPlan(false);
    try {
      const conv = await messageService.createConversation(
        {
          participantId: detail.candidate.userId,
          type: "PROFESSIONAL",
        },
        "employer"
      );
      router.push(
        `/employer/messages?conversation=${encodeURIComponent(conv.data.id)}`
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setChatNeedsPlan(true);
      }
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start conversation with candidate."
      );
    } finally {
      setStartingChat(false);
    }
  }

  async function handleScheduleInterview() {
    if (!detail || !ivDateTime || updating) return;
    setUpdating(true);
    setError("");
    setMessage("");
    try {
      await employerService.scheduleInterview({
        applicationId: detail.id,
        mode: ivMode,
        scheduledAt: new Date(ivDateTime).toISOString(),
        durationMinutes: Number(ivDuration) || 45,
        location: ivLocation.trim() || undefined,
        meetingLink: ivLink.trim() || undefined,
        instructions: ivInstructions.trim() || undefined,
      });
      setInterviewOpen(false);
      setIvDateTime("");
      setIvLocation("");
      setIvLink("");
      setIvInstructions("");
      await Promise.all([openDetail(detail.id), loadList()]);
      setMessage("Interview scheduled and candidate notified.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to schedule interview."
      );
    } finally {
      setUpdating(false);
    }
  }

  async function handleSubmitCandidateReview() {
    if (!detail || submittingReview) return;
    setSubmittingReview(true);
    setError("");
    setMessage("");
    try {
      await employerService.submitReview({
        jobSeekerId: detail.candidate.id,
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      });
      setReviewComment("");
      setMessage(
        `Submitted ${reviewRating}★ review for ${detail.candidate.fullName}.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit review."
      );
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          {heading}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { key: "total", label: "Total" },
          { key: "SUBMITTED", label: "Submitted" },
          { key: "UNDER_REVIEW", label: "Under Review" },
          { key: "SHORTLISTED", label: "Shortlisted" },
          { key: "INTERVIEW_SCHEDULED", label: "Interviews" },
          { key: "SELECTED", label: "Selected" },
        ].map((item) => (
          <div
            key={item.key}
            className="rounded-xl border border-slate-200 bg-white p-3.5"
          >
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="mt-1 text-xl font-semibold text-brand-dark">
              {stats[item.key] ?? 0}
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
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          {chatNeedsPlan && (
            <Link
              href="/employer/membership"
              className="text-xs font-semibold text-brand-primary underline"
            >
              Upgrade Employer Membership
            </Link>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-3">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate or job..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <select
          aria-label="Filter by job"
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none"
        >
          <option value="">All Jobs</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
          <option value="SELECTED">Selected</option>
          <option value="REJECTED">Rejected</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        {/* Application Cards */}
        <div className="space-y-3">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
              <Loader2
                size={20}
                className="mr-2 animate-spin text-brand-secondary"
              />
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No matching applications found.
            </div>
          ) : (
            applications.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => void openDetail(app.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selectedId === app.id
                    ? "border-brand-primary bg-emerald-50/40"
                    : "border-slate-200 bg-white hover:border-emerald-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-brand-dark">
                        {app.candidate.fullName}
                      </span>
                      {app.candidate.isVerified && (
                        <BadgeCheck size={15} className="text-emerald-600" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {app.candidate.designation} · {app.candidate.experienceYears}{" "}
                      yrs exp
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      statusColors[app.status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {app.status.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="mt-2 text-xs font-medium text-brand-secondary">
                  Applied for: {app.jobTitle}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {new Date(app.appliedAt).toLocaleDateString("en-IN")}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Detail Drawer */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          {loadingDetail ? (
            <div className="flex items-center justify-center py-20 text-sm text-slate-500">
              <Loader2
                size={20}
                className="mr-2 animate-spin text-brand-secondary"
              />
              Loading candidate details...
            </div>
          ) : !detail ? (
            <div className="py-20 text-center text-sm text-slate-500">
              Select an application on the left to review candidate
              qualifications, resume, and hiring actions.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-brand-dark">
                      {detail.candidate.fullName}
                    </h2>
                    {detail.candidate.isVerified && (
                      <BadgeCheck size={18} className="text-emerald-600" />
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {detail.candidate.designation} ·{" "}
                    {detail.candidate.specialty} ·{" "}
                    {detail.candidate.experienceYears} yrs
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {detail.candidate.email}
                    {detail.candidate.phone ? ` · ${detail.candidate.phone}` : ""}
                    {detail.candidate.location
                      ? ` · ${detail.candidate.location}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={startingChat}
                    onClick={() => void handleMessageCandidate()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                  >
                    {startingChat ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <MessageCircle size={14} />
                    )}
                    Message Candidate
                  </button>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusColors[detail.status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {detail.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>

              {/* Actions */}
              {detail.allowedNextStatuses.length > 0 && (
                <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-700">
                    Update Application Stage
                  </p>
                  <input
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Optional candidate-visible status note..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500"
                  />
                  <div className="flex flex-wrap gap-2">
                    {detail.allowedNextStatuses.map((nextStatus) => (
                      <button
                        key={nextStatus}
                        type="button"
                        disabled={updating}
                        onClick={() => void handleStatusTransition(nextStatus)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                          nextStatus === "REJECTED"
                            ? "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                            : "bg-brand-primary text-white hover:bg-brand-secondary"
                        }`}
                      >
                        Move to {nextStatus.replace(/_/g, " ")}
                      </button>
                    ))}
                    {detail.status !== "REJECTED" &&
                      detail.status !== "WITHDRAWN" && (
                        <button
                          type="button"
                          onClick={() => setInterviewOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          <CalendarPlus size={14} />
                          Schedule Interview
                        </button>
                      )}
                  </div>
                </div>
              )}

              {/* Cover Letter & Resume */}
              {detail.coverLetter && (
                <div>
                  <h3 className="text-sm font-semibold text-brand-dark">
                    Cover Letter
                  </h3>
                  <p className="mt-1 whitespace-pre-line rounded-xl bg-slate-50 p-3 text-xs leading-6 text-slate-700">
                    {detail.coverLetter}
                  </p>
                </div>
              )}

              {detail.resumeDownloadUrl && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <FileText size={16} className="text-brand-secondary" />
                    <span>{detail.resumeName || detail.resumeFileName}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handleDownloadResume(
                          detail.id,
                          detail.resumeFileName,
                          true
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <FileText size={14} />
                      View Resume
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleDownloadResume(
                          detail.id,
                          detail.resumeFileName
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      <Download size={14} />
                      Download Resume
                    </button>
                  </div>
                </div>
              )}

              {/* Submitted Application Credentials */}
              {detail.submittedCredentials &&
                detail.submittedCredentials.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-brand-dark">
                      Submitted Licences & Credentials
                    </h3>
                    <div className="mt-2 space-y-2">
                      {detail.submittedCredentials.map((cred) => (
                        <div
                          key={cred.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-emerald-900">
                              {cred.title}{" "}
                              <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                {cred.verificationStatus.replace(/_/g, " ")}
                              </span>
                            </p>
                            <p className="text-emerald-700">
                              {cred.issuingAuthority} · Reg #{cred.registrationNumber}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void handleDownloadCredential(
                                  detail.id,
                                  cred.id,
                                  cred.fileName,
                                  true
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <FileText size={13} />
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleDownloadCredential(
                                  detail.id,
                                  cred.id,
                                  cred.fileName,
                                  false
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-200"
                            >
                              <Download size={13} />
                              Download
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Verified Credentials */}
              {detail.candidate.verifiedCredentials.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-brand-dark">
                    Verified Credentials on Profile
                  </h3>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {detail.candidate.verifiedCredentials.map((cred) => (
                      <div
                        key={cred.id}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-emerald-800">
                            {cred.title}
                          </p>
                          <p className="text-emerald-700">
                            {cred.issuingAuthority}
                            {cred.registrationNumber
                              ? ` · #${cred.registrationNumber}`
                              : ""}
                          </p>
                        </div>
                        {cred.downloadUrl && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void handleDownloadCredential(
                                  detail.id,
                                  cred.id,
                                  `${cred.title}.pdf`,
                                  true
                                )
                              }
                              className="rounded border border-emerald-200 bg-white px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleDownloadCredential(
                                  detail.id,
                                  cred.id,
                                  `${cred.title}.pdf`,
                                  false
                                )
                              }
                              className="rounded bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-200"
                            >
                              Download
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education & Skills */}
              {detail.candidate.skills.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-brand-dark">
                    Skills
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detail.candidate.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Hired Candidate Rating & Review */}
              {detail.status === "SELECTED" && (
                <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                  <div className="flex items-center gap-2">
                    <Star size={16} className="fill-amber-400 text-amber-500" />
                    <h3 className="text-xs font-semibold text-brand-dark">
                      Rate & Review Hired Candidate
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setReviewRating(starVal)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          reviewRating >= starVal
                            ? "border-amber-300 bg-amber-100 text-amber-800"
                            : "border-slate-200 bg-white text-slate-500"
                        }`}
                      >
                        {starVal}★
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Optional professional feedback on clinical competence and teamwork..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    disabled={submittingReview}
                    onClick={() => void handleSubmitCandidateReview()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
                  >
                    <Star size={13} />
                    {submittingReview ? "Submitting..." : "Submit Verified Review"}
                  </button>
                </div>
              )}

              {/* Internal Employer Notes */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="text-xs font-semibold text-brand-dark">
                  Internal Employer Notes (Private — never shared with
                  candidate)
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => void handleSaveNotes()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Save size={14} />
                  Save Internal Notes
                </button>
              </div>

              {/* Status Timeline */}
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold text-slate-500">
                  Application Timeline
                </h3>
                <div className="mt-2 space-y-2">
                  {detail.statusHistory.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-start justify-between text-xs text-slate-600"
                    >
                      <span>
                        <strong className="text-brand-dark">
                          {h.status.replace(/_/g, " ")}
                        </strong>
                        {h.note ? ` — ${h.note}` : ""}
                      </span>
                      <span className="text-slate-400">
                        {new Date(h.createdAt).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Schedule Interview Modal */}
      {interviewOpen && detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-brand-dark">
                Schedule Interview — {detail.candidate.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setInterviewOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Mode
                  </label>
                  <select
                    value={ivMode}
                    onChange={(e) =>
                      setIvMode(e.target.value as "ONLINE" | "IN_PERSON")
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="ONLINE">Online</option>
                    <option value="IN_PERSON">In Person</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={15}
                    value={ivDuration}
                    onChange={(e) => setIvDuration(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={ivDateTime}
                  onChange={(e) => setIvDateTime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              {ivMode === "ONLINE" ? (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Meeting Link
                  </label>
                  <input
                    type="url"
                    value={ivLink}
                    onChange={(e) => setIvLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Interview Venue / Location
                  </label>
                  <input
                    value={ivLocation}
                    onChange={(e) => setIvLocation(e.target.value)}
                    placeholder="Hospital HR Block, Floor 2"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={ivInstructions}
                  onChange={(e) => setIvInstructions(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setInterviewOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!ivDateTime || updating}
                onClick={() => void handleScheduleInterview()}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
              >
                {updating ? "Scheduling..." : "Confirm Interview"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

