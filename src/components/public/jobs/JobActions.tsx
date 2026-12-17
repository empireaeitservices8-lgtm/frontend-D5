"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Bookmark,
  Share2,
  Check,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { savedJobService } from "@/services/savedJobService";

interface JobActionsProps {
  jobId: string;
  jobTitle: string;
}

export default function JobActions({
  jobId,
  jobTitle,
}: JobActionsProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [saved, setSaved] = useState(false);

  const [shareMessage, setShareMessage] =
    useState("");

  const targetDashboardJob = `/job-seeker/jobs/${jobId}`;
  const redirectUrl = encodeURIComponent(targetDashboardJob);

  async function handleSaveJob() {
    if (!isAuthenticated || user?.role !== "JOB_SEEKER") {
      router.push(`/login?role=job-seeker&redirect=${redirectUrl}`);
      return;
    }
    try {
      if (saved) {
        await savedJobService.removeSavedJob(jobId);
        setSaved(false);
      } else {
        await savedJobService.saveJob(jobId);
        setSaved(true);
      }
    } catch {
      router.push(`/login?role=job-seeker&redirect=${redirectUrl}`);
    }
  }

  async function handleShare() {
    setShareMessage("");

    try {
      if (navigator.share) {
        await navigator.share({
          title: jobTitle,
          text: `Explore ${jobTitle} on D5 Connect`,
          url: window.location.href,
        });

        return;
      }

      await navigator.clipboard.writeText(
        window.location.href
      );

      setShareMessage("Job link copied!");
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        return;
      }

      setShareMessage(
        "Unable to share. Copy the page URL instead."
      );
    }
  }

  return (
    <div className="space-y-3">

      <Link
        href={
          isAuthenticated && user?.role === "JOB_SEEKER"
            ? targetDashboardJob
            : `/login?role=job-seeker&redirect=${redirectUrl}`
        }
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-4 text-sm font-bold text-white transition-colors hover:bg-brand-secondary"
      >
        Apply Now
        <ArrowRight size={18} />
      </Link>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        <button
          type="button"
          aria-pressed={saved}
          onClick={() => void handleSaveJob()}
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors ${
            saved
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          {saved ? (
            <Check size={18} />
          ) : (
            <Bookmark size={18} />
          )}

          {saved ? "Saved" : "Save Job"}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Share2 size={18} />
          Share
        </button>

      </div>

      {shareMessage && (
        <p
          role="status"
          className="text-center text-xs text-brand-secondary"
        >
          {shareMessage}
        </p>
      )}

      <p className="text-center text-xs leading-5 text-slate-500">
        Sign in as a job seeker to submit your application.
      </p>

    </div>
  );
}