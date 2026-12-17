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
} from "lucide-react";
import { employerService } from "@/services/employerService";
import { messageService } from "@/services/messageService";

export default function EmployerSavedCandidatesPage() {
  const router = useRouter();
  const [items, setItems] = useState<
    Awaited<ReturnType<typeof employerService.listSavedCandidates>>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSaved() {
    try {
      setLoading(true);
      const data = await employerService.listSavedCandidates();
      setItems(data);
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

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-400">
                  Saved {new Date(item.savedAt).toLocaleDateString("en-IN")}
                </span>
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
          ))}
        </div>
      )}
    </div>
  );
}

