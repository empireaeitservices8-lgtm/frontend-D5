"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarClock,
  Video,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  employerService,
  type EmployerInterviewItem,
} from "@/services/employerService";

export default function EmployerInterviewsPage() {
  const [interviews, setInterviews] = useState<EmployerInterviewItem[]>([]);
  const [scope, setScope] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [rescheduleItem, setRescheduleItem] =
    useState<EmployerInterviewItem | null>(null);
  const [newDateTime, setNewDateTime] = useState("");
  const [newLink, setNewLink] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await employerService.listInterviews({
        scope: scope === "ALL" ? undefined : scope,
        status: statusFilter || undefined,
      });
      setInterviews(res.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load interviews."
      );
    } finally {
      setLoading(false);
    }
  }, [scope, statusFilter]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadInterviews(), 0);
    return () => window.clearTimeout(id);
  }, [loadInterviews]);

  async function handleComplete(id: string) {
    try {
      await employerService.completeInterview(id);
      await loadInterviews();
      setMessage("Interview marked as completed.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to complete interview."
      );
    }
  }

  async function handleCancel(id: string) {
    const reason = window.prompt("Optional cancellation reason:") || undefined;
    try {
      await employerService.cancelInterview(id, reason);
      await loadInterviews();
      setMessage("Interview cancelled.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel interview."
      );
    }
  }

  async function handleReschedule() {
    if (!rescheduleItem || !newDateTime) return;
    try {
      await employerService.rescheduleInterview(rescheduleItem.id, {
        scheduledAt: new Date(newDateTime).toISOString(),
        meetingLink: newLink.trim() || undefined,
        location: newLocation.trim() || undefined,
      });
      setRescheduleItem(null);
      await loadInterviews();
      setMessage("Interview rescheduled and candidate notified.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reschedule interview."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Interview Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track scheduled interviews, reschedule times, or record completed
          sessions.
        </p>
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

      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <select
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="ALL">All Time</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="PAST">Past</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="RESCHEDULED">Rescheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
          Loading interviews...
        </div>
      ) : interviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No interviews found. Schedule an interview from the Applications page.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {interviews.map((iv) => (
            <div
              key={iv.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-brand-dark">
                    {iv.candidateName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {iv.jobTitle} · {iv.candidateDesignation}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {iv.status}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <CalendarClock size={14} className="text-brand-secondary" />
                  {new Date(iv.scheduledAt).toLocaleString("en-IN")} (
                  {iv.durationMinutes} mins)
                </p>
                <p className="flex items-center gap-2">
                  {iv.mode === "ONLINE" ? (
                    <Video size={14} className="text-brand-secondary" />
                  ) : (
                    <MapPin size={14} className="text-brand-secondary" />
                  )}
                  {iv.mode === "ONLINE"
                    ? iv.meetingLink || "Online meeting link pending"
                    : iv.location || "In-person venue"}
                </p>
              </div>

              {(iv.status === "SCHEDULED" || iv.status === "RESCHEDULED") && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleItem(iv);
                      setNewDateTime(iv.scheduledAt.slice(0, 16));
                      setNewLink(iv.meetingLink || "");
                      setNewLocation(iv.location || "");
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RefreshCw size={13} />
                    Reschedule
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleComplete(iv.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <CheckCircle2 size={13} />
                    Complete
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCancel(iv.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <XCircle size={13} />
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {rescheduleItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-brand-dark">
              Reschedule Interview — {rescheduleItem.candidateName}
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <label className="text-xs font-medium text-slate-600">
                  New Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={newDateTime}
                  onChange={(e) => setNewDateTime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              {rescheduleItem.mode === "ONLINE" ? (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Meeting Link
                  </label>
                  <input
                    value={newLink}
                    onChange={(e) => setNewLink(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Venue
                  </label>
                  <input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => void handleReschedule()}
                className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

