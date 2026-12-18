"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ClipboardList,
  Clock3,
  UsersRound,
  CheckCircle2,
  Search,
  BriefcaseBusiness,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Building2,
  MapPin,
  CalendarDays,
  FileText,
  Download,
  X,
  AlertCircle,
  Loader2,
  Video,
  MessageCircle,
} from "lucide-react";

import {
  applicationService,
  type JobSeekerApplicationItem,
} from "@/services/applicationService";
import { messageService } from "@/services/messageService";
import { ApiError } from "@/lib/api";
import { applicationStatuses } from "@/constants/applicationStatuses";
import ApplicationStatusBadge from "./ApplicationStatusBadge";
import type { ApplicationStatus } from "@/types/jobApplication";

type StatusFilter = "ALL" | ApplicationStatus;
const PAGE_SIZE = 6;

export default function MyApplications() {
  const router = useRouter();
  const [items, setItems] = useState<JobSeekerApplicationItem[]>([]);
  const [statistics, setStatistics] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState("LATEST");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<JobSeekerApplicationItem | null>(
    null
  );
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const [chatNotice, setChatNotice] = useState<{
    message: string;
    needsPlan?: boolean;
  } | null>(null);

  async function handleMessageEmployer(app: JobSeekerApplicationItem) {
    if (!app.employerId || startingChat) return;
    setStartingChat(true);
    setChatNotice(null);
    try {
      const conv = await messageService.createConversation(
        {
          participantId: app.employerId,
          type: "EMPLOYER",
        },
        "job-seeker"
      );
      setSelected(null);
      router.push(
        `/job-seeker/messages?conversation=${encodeURIComponent(conv.data.id)}`
      );
    } catch (err) {
      setChatNotice({
        message:
          err instanceof Error
            ? err.message
            : "Unable to open conversation with employer.",
        needsPlan: err instanceof ApiError && err.status === 403,
      });
    } finally {
      setStartingChat(false);
    }
  }

  const loadApplications = useCallback(async () => {
    try {
      setError("");
      const data = await applicationService.listApplications({
        search: search.trim() || undefined,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        sort,
        page,
        limit: PAGE_SIZE,
      });
      setItems(data.items);
      setTotal(data.total);
      setTotalPages(Math.max(1, data.totalPages));
      setStatistics(data.statistics);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load applications"
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadApplications();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadApplications]);

  async function handleWithdraw(app: JobSeekerApplicationItem) {
    setWithdrawing(true);
    setError("");
    try {
      const updated = await applicationService.withdrawApplication(app.id);
      setSelected(updated);
      setConfirmWithdraw(false);
      setMessage(`Application for ${app.jobTitle} has been withdrawn.`);
      await loadApplications();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to withdraw application"
      );
    } finally {
      setWithdrawing(false);
    }
  }

  async function handleDownloadResume(app: JobSeekerApplicationItem) {
    try {
      const blob = await applicationService.downloadApplicationResume(app.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = app.resumeFileName || "resume.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to download resume"
      );
    }
  }

  const stats = [
    {
      label: "Total Applications",
      value: statistics.total ?? 0,
      icon: ClipboardList,
      color: "bg-emerald-50 text-emerald-700",
      filter: "ALL" as StatusFilter,
    },
    {
      label: "Under Review",
      value: statistics.UNDER_REVIEW ?? 0,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
      filter: "UNDER_REVIEW" as StatusFilter,
    },
    {
      label: "Shortlisted",
      value: statistics.SHORTLISTED ?? 0,
      icon: UsersRound,
      color: "bg-purple-50 text-purple-700",
      filter: "SHORTLISTED" as StatusFilter,
    },
    {
      label: "Selected",
      value: statistics.SELECTED ?? 0,
      icon: CheckCircle2,
      color: "bg-blue-50 text-blue-700",
      filter: "SELECTED" as StatusFilter,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            My Applications
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track your submitted healthcare job applications, interviews, and
            status history.
          </p>
        </div>

        <Link
          href="/job-seeker/jobs"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <BriefcaseBusiness size={18} />
          Find More Jobs
        </Link>
      </div>

      {message && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {message}
          </span>
          <button type="button" onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const active = statusFilter === stat.filter;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => {
                setStatusFilter(stat.filter);
                setPage(1);
              }}
              className={`flex items-center gap-4 rounded-2xl border bg-white p-5 text-left transition hover:shadow-sm ${
                active ? "border-brand-primary ring-1 ring-brand-primary" : "border-slate-200"
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={22} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-3xl font-semibold text-brand-dark">
                  {stat.value}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_180px]">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              aria-label="Search applications"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by job title, employer, or location..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Statuses</option>
            {Object.entries(applicationStatuses).map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort applications"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="LATEST">Latest Applied</option>
            <option value="UPDATED">Recently Updated</option>
            <option value="OLDEST">Oldest First</option>
          </select>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Showing {items.length} of {total} applications
        </p>
      </section>

      {/* Applications List */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <ClipboardList
            size={44}
            strokeWidth={1.5}
            className="mx-auto text-slate-300"
          />
          <h2 className="mt-5 text-xl font-semibold text-brand-dark">
            No applications found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Browse published healthcare jobs and apply to start tracking your
            applications here.
          </p>
          <Link
            href="/job-seeker/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
          >
            Explore Jobs
            <ArrowRight size={17} />
          </Link>
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((app) => (
            <article
              key={app.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-200 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                      <Building2 size={22} />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-brand-dark">
                        {app.jobTitle}
                      </h3>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {app.employerName}
                      </p>
                    </div>
                  </div>
                  <ApplicationStatusBadge status={app.status} />
                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    {app.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Applied {new Date(app.appliedAt).toLocaleDateString("en-IN")}
                  </span>
                  {app.interviews.length > 0 && (
                    <span className="flex items-center gap-1.5 font-semibold text-brand-secondary">
                      <Video size={14} />
                      Interview{" "}
                      {new Date(app.interviews[0].scheduledAt).toLocaleDateString(
                        "en-IN"
                      )}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <Link
                  href={`/job-seeker/jobs/${app.jobId}`}
                  className="text-xs font-semibold text-slate-600 hover:text-brand-primary"
                >
                  View Job
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setSelected(app);
                    setConfirmWithdraw(false);
                    setChatNotice(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-brand-primary hover:bg-emerald-100"
                >
                  View Details & Timeline
                  <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-xl border border-slate-200 bg-white p-3 disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-slate-200 bg-white p-3 disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <ApplicationStatusBadge status={selected.status} />
                  {selected.employerId && (
                    <button
                      type="button"
                      disabled={startingChat}
                      onClick={() => void handleMessageEmployer(selected)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-secondary disabled:opacity-60"
                    >
                      {startingChat ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <MessageCircle size={14} />
                      )}
                      Message Employer
                    </button>
                  )}
                </div>
                <h2 className="mt-3 text-xl font-semibold text-brand-dark">
                  {selected.jobTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selected.employerName} · {selected.location}
                </p>
                {chatNotice && (
                  <div
                    role="alert"
                    className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
                  >
                    <p>{chatNotice.message}</p>
                    {chatNotice.needsPlan && (
                      <Link
                        href="/job-seeker/membership"
                        className="mt-1 inline-block font-semibold text-brand-primary underline"
                      >
                        View Job Seeker Membership Plans
                      </Link>
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-6">
              {selected.interviews.length > 0 && (
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                  <h3 className="text-sm font-semibold text-brand-dark">
                    Scheduled Interviews
                  </h3>
                  <div className="mt-3 space-y-3">
                    {selected.interviews.map((iv) => (
                      <div
                        key={iv.id}
                        className="rounded-xl bg-white p-3 text-xs text-slate-600"
                      >
                        <div className="flex items-center justify-between font-semibold text-brand-dark">
                          <span>
                            {iv.mode.replaceAll("_", " ")} Interview (
                            {iv.durationMinutes} min)
                          </span>
                          <span>{iv.status}</span>
                        </div>
                        <p className="mt-1">
                          {new Date(iv.scheduledAt).toLocaleString("en-IN")}
                        </p>
                        {iv.location && <p className="mt-1">Location: {iv.location}</p>}
                        {iv.meetingLink && (
                          <a
                            href={iv.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block font-semibold text-brand-secondary underline"
                          >
                            Join Meeting Link
                          </a>
                        )}
                        {iv.instructions && (
                          <p className="mt-1 text-slate-500">{iv.instructions}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {selected.resumeFileName && (
                <section className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-3">
                    <FileText size={20} className="text-brand-secondary" />
                    <div>
                      <p className="text-sm font-semibold text-brand-dark">
                        {selected.resumeName || "Attached Resume"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {selected.resumeFileName}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadResume(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                  >
                    <Download size={14} />
                    Download
                  </button>
                </section>
              )}

              {selected.coverLetter && (
                <section>
                  <h3 className="text-sm font-semibold text-brand-dark">
                    Your Cover Letter
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                    {selected.coverLetter}
                  </p>
                </section>
              )}

              <section>
                <h3 className="text-sm font-semibold text-brand-dark">
                  Status Timeline
                </h3>
                <ol className="mt-3 space-y-3 border-l-2 border-emerald-200 pl-4">
                  {selected.statusHistory.map((h) => (
                    <li key={h.id} className="text-xs">
                      <p className="font-semibold text-brand-dark">
                        {h.status.replaceAll("_", " ")}
                      </p>
                      {h.note && <p className="mt-0.5 text-slate-600">{h.note}</p>}
                      <p className="mt-0.5 text-slate-400">
                        {new Date(h.createdAt).toLocaleString("en-IN")}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              {!["SELECTED", "REJECTED", "WITHDRAWN"].includes(
                selected.status
              ) && (
                <div className="border-t border-slate-100 pt-4">
                  {!confirmWithdraw ? (
                    <button
                      type="button"
                      onClick={() => setConfirmWithdraw(true)}
                      className="rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Withdraw Application
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                      <span className="text-xs font-medium text-red-700">
                        Are you sure you want to withdraw this application?
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmWithdraw(false)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                        >
                          Keep
                        </button>
                        <button
                          type="button"
                          disabled={withdrawing}
                          onClick={() => handleWithdraw(selected)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {withdrawing && (
                            <Loader2 size={13} className="animate-spin" />
                          )}
                          Confirm Withdraw
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
