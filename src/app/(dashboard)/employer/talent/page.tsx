"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  BadgeCheck,
  Bookmark,
  Send,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import {
  employerService,
  type EmployerJobDto,
} from "@/services/employerService";
import { messageService } from "@/services/messageService";

type TalentCandidate = Awaited<
  ReturnType<typeof employerService.searchTalent>
>["items"][number];

export default function EmployerTalentSearchPage() {
  const router = useRouter();
  const [items, setItems] = useState<TalentCandidate[]>([]);
  const [jobs, setJobs] = useState<EmployerJobDto[]>([]);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [location, setLocation] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [openToWorkOnly, setOpenToWorkOnly] = useState(false);
  const [historyHydrated, setHistoryHydrated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inviteTarget, setInviteTarget] = useState<TalentCandidate | null>(
    null
  );
  const [inviteJobId, setInviteJobId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      setSearch(sp.get("search") || "");
      setSpecialty(sp.get("specialty") || "");
      setLocation(sp.get("location") || "");
      setVerifiedOnly(sp.get("verifiedOnly") === "true");
      setOpenToWorkOnly(sp.get("openToWorkOnly") === "true");
      setHistoryHydrated(true);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    if (!historyHydrated) return;
    const id = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (specialty.trim()) params.set("specialty", specialty.trim());
      if (location.trim()) params.set("location", location.trim());
      if (verifiedOnly) params.set("verifiedOnly", "true");
      if (openToWorkOnly) params.set("openToWorkOnly", "true");
      const qs = params.toString();
      const targetUrl = qs ? `/employer/talent?${qs}` : "/employer/talent";
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (targetUrl !== currentUrl) {
        window.history.pushState(null, "", targetUrl);
      }
    }, 350);
    return () => window.clearTimeout(id);
  }, [historyHydrated, search, specialty, location, verifiedOnly, openToWorkOnly]);

  const loadTalent = useCallback(async () => {
    if (!historyHydrated) return;
    try {
      setLoading(true);
      const [res, jobsRes] = await Promise.all([
        employerService.searchTalent({
          search: search.trim() || undefined,
          specialty: specialty.trim() || undefined,
          location: location.trim() || undefined,
          verifiedOnly,
          openToWorkOnly,
        }),
        employerService.listJobs({ status: "PUBLISHED", limit: 50 }),
      ]);
      setItems(res.items);
      setJobs(jobsRes.jobs);
      if (jobsRes.jobs.length > 0 && !inviteJobId) {
        setInviteJobId(jobsRes.jobs[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to search talent."
      );
    } finally {
      setLoading(false);
    }
  }, [historyHydrated, search, specialty, location, verifiedOnly, openToWorkOnly, inviteJobId]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadTalent(), 0);
    return () => window.clearTimeout(id);
  }, [loadTalent]);

  async function toggleSave(candidate: TalentCandidate) {
    setError("");
    try {
      if (candidate.isSaved) {
        await employerService.removeSavedCandidate(candidate.id);
        setMessage(`${candidate.fullName} removed from saved candidates.`);
      } else {
        await employerService.saveCandidate(candidate.id);
        setMessage(`${candidate.fullName} saved to shortlist.`);
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === candidate.id ? { ...item, isSaved: !item.isSaved } : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update saved status."
      );
    }
  }

  async function handleSendInvite() {
    if (!inviteTarget || !inviteJobId || !inviteMessage.trim() || sendingInvite)
      return;
    setSendingInvite(true);
    setError("");
    try {
      await employerService.sendInvitation({
        jobId: inviteJobId,
        jobSeekerId: inviteTarget.id,
        message: inviteMessage.trim(),
      });
      setInviteTarget(null);
      setInviteMessage("");
      setMessage(`Job invitation sent to ${inviteTarget.fullName}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send invitation."
      );
    } finally {
      setSendingInvite(false);
    }
  }

  async function handleStartChat(candidate: TalentCandidate) {
    try {
      const convRes = await messageService.createConversation(
        { participantId: candidate.userId, type: "PROFESSIONAL" },
        "employer"
      );
      router.push(
        `/employer/messages?conversation=${encodeURIComponent(convRes.data.id)}`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to open conversation."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Talent Search
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Discover healthcare professionals who have enabled employer
          visibility.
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

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, skill, designation..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <input
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Filter by specialty..."
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by city/state..."
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex flex-wrap gap-5 text-xs text-slate-600">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Verified professionals only
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={openToWorkOnly}
              onChange={(e) => setOpenToWorkOnly(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Open to work
          </label>
          {(search || specialty || location || verifiedOnly || openToWorkOnly) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSpecialty("");
                setLocation("");
                setVerifiedOnly(false);
                setOpenToWorkOnly(false);
              }}
              className="ml-auto font-semibold text-brand-secondary hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
          Searching healthcare talent...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No eligible candidates match your current filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((cand) => (
            <div
              key={cand.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/professionals/${cand.id}`}
                        className="text-lg font-semibold text-brand-dark hover:text-brand-secondary"
                      >
                        {cand.fullName}
                      </Link>
                      {cand.isVerified && (
                        <BadgeCheck size={16} className="text-emerald-600" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      {cand.designation} · {cand.specialty}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {cand.location} · {cand.experienceYears} yrs experience
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={cand.isSaved ? "Unsave candidate" : "Save candidate"}
                    onClick={() => void toggleSave(cand)}
                    className={`rounded-lg border p-2 ${
                      cand.isSaved
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Bookmark
                      size={16}
                      className={cand.isSaved ? "fill-emerald-700" : ""}
                    />
                  </button>
                </div>

                {cand.summary && (
                  <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-600">
                    {cand.summary}
                  </p>
                )}

                {cand.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cand.skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setInviteTarget(cand)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                >
                  <Send size={13} />
                  Send Invitation
                </button>
                <button
                  type="button"
                  onClick={() => void handleStartChat(cand)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <MessageCircle size={13} />
                  Message
                </button>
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
                  Personal Invitation Message *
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

