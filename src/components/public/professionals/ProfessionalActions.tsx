
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Bookmark,
  Send,
  Share2,
  Check,
  ShieldCheck,
} from "lucide-react";

interface ProfessionalActionsProps {
  professionalId: string;
  professionalName: string;
  canInvite: boolean;
}

export default function ProfessionalActions({
  professionalId,
  professionalName,
  canInvite,
}: ProfessionalActionsProps) {
  const [shareMessage, setShareMessage] =
    useState("");

  const redirect = encodeURIComponent(
    `/professionals/${professionalId}`
  );

  const loginUrl =
    `/login?role=employer&redirect=${redirect}`;

  async function handleShare() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: professionalName,
          text: `Explore ${professionalName}'s professional profile on D5 Connect.`,
          url,
        });

        setShareMessage("Profile shared.");
      } else {
        await navigator.clipboard.writeText(url);

        setShareMessage("Profile link copied!");
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        return;
      }

      setShareMessage(
        "Unable to share. Copy the URL from your browser."
      );
    }
  }

  return (
    <div className="space-y-3">

      {/* Invite to Apply */}

      {canInvite ? (
        <Link
          href={loginUrl}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
        >
          <Send size={18} />

          Invite to Apply
        </Link>
      ) : (
        <button
          type="button"
          disabled
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-3.5 text-sm font-semibold text-slate-400"
        >
          <Send size={18} />

          Currently Unavailable
        </button>
      )}

      {/* Shortlist Professional */}

      <Link
        href={loginUrl}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 px-5 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-emerald-50"
      >
        <Bookmark size={18} />

        Shortlist Professional
      </Link>

      {/* Share Profile */}

      <button
        type="button"
        onClick={handleShare}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
      >
        <Share2 size={18} />

        Share Profile
      </button>

      {shareMessage && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 text-xs text-slate-600"
        >
          {shareMessage.includes("copied") && (
            <Check
              size={15}
              className="text-emerald-600"
            />
          )}

          {shareMessage}
        </div>
      )}

      {/* Authentication Notice */}

      <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3">

        <ShieldCheck
          size={17}
          className="mt-0.5 shrink-0 text-brand-secondary"
        />

        <p className="text-xs leading-5 text-slate-500">
          Employer authentication is required
          to shortlist professionals and send
          recruitment invitations.
        </p>

      </div>

    </div>
  );
}
