"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Trash2,
  MessageCircle,
  BadgeCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Send,
  X,
} from "lucide-react";
import {
  employerService,
  type EmployerJobDto,
} from "@/services/employerService";
import { messageService } from "@/services/messageService";

export default function EmployerSavedCandidatesPage() {
  const router = useRouter();
  const [items, setItems] = useState<
    Awaited<ReturnType<typeof employerService.listSavedCandidates>>
  >([]);
  const [jobs, setJobs] = useState<EmployerJobDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteTarget, setInviteTarget] = useState<{
    id: string;
    fullName: string;
  } | null>(null);
  const [inviteJobId, setInviteJobId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadSaved() {
    try {
      setLoading(true);
      const [data, jobsRes] = await Promise.all([
        employerService.listSavedCandidates(),
        employerService.listJobs({ status: "PUBLISHED", limit: 50 }).catch(() => ({
          jobs: [] as EmployerJobDto[],
        })),
      ]);
      setItems(data);
      setJobs(jobsRes.jobs);
      if (jobsRes.jobs.length > 0 && !inviteJobId) {
        setInviteJobId(jobsRes.jobs[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load saved candidates."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadSaved(), 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleRemove(jobSeekerId: string) {
    try {
      await employerService.removeSavedCandidate(jobSeekerId);
      setItems((prev) =>
        prev.filter((item) => item.jobSeekerId !== jobSeekerId)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to remove candidate."
      );
    }
  }

  async function handleMessage(userId: string) {
    try {
      const conv = await messageService.createConversation(
        { participantId: userId, type: "PROFESSIONAL" },
        "employer"
      );
      router.push(
        `/employer/messages?conversation=${encodeURIComponent(conv.data.id)}`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to start conversation."
      );
    }
  }

  async function handleSendInvite() {
    if (!inviteTarget || !inviteJobId || !inviteMessage.trim() || sendingInvite)
      return;
    setSendingInvite(true);
    setError("");
    setMessage("");
    try {
      await employerService.sendInvitation({
        jobId: inviteJobId,
        jobSeekerId: inviteTarget.id,
        message: inviteMessage.trim(),
      });
      setMessage(`Invitation sent to ${inviteTarget.fullName}.`);
      setInviteTarget(null);
      setInviteMessage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send invitation."
      );
    } finally {
      setSendingInvite(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Saved Candidates
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Shortlisted healthcare professionals saved for active and upcoming
          roles.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mr-2 inline" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
          Loading saved candidates...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <Bookmark size={36} className="mx-auto text-brand-secondary" />
          <p className="mt-3 text-sm text-slate-500">
            No saved candidates yet. Bookmark professionals from Talent Search.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-semibold text-brand-dark">
                      {item.candidate.fullName}
                    </h2>
                    {item.candidate.isVerified && (
                      <BadgeCheck size={16} className="text-emerald-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600">
                    {item.candidate.designation} · {item.candidate.specialty}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.candidate.location} ·{" "}
                    {item.candidate.experienceYears} yrs experience
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Remove saved candidate"
                  onClick={() => void handleRemove(item.jobSeekerId)}
                  className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {item.notes && (
                <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                  {item.notes}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-400">
                  Saved {new Date(item.savedAt).toLocaleDateString("en-IN")}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setInviteTarget({
                        id: item.candidate.id,
                        fullName: item.candidate.fullName,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-dark hover:bg-slate-50"
                  >
                    <Send size={13} />
                    Invite
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMessage(item.candidate.userId)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-secondary"
                  >
                    <MessageCircle size={13} />
                    Message
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {inviteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-brand-dark">
                Invite {inviteTarget.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="rounded-lg p-1 text-slate-500"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Select Published Job *
                </label>
                <select
                  value={inviteJobId}
                  onChange={(e) => setInviteJobId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {jobs.length === 0 ? (
                    <option value="">No published jobs available</option>
                  ) : (
                    jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Invitation Message *
                </label>
                <textarea
                  rows={4}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder="Share why their clinical background fits this role..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInviteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  !inviteJobId || !inviteMessage.trim() || sendingInvite
                }
                onClick={() => void handleSendInvite()}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {sendingInvite ? "Sending..." : "Send Invitation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
