
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Share2,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";

interface EventActionsProps {
  eventId: string;
  eventTitle: string;
  registrationOpen: boolean;
}

export default function EventActions({
  eventId,
  eventTitle,
  registrationOpen,
}: EventActionsProps) {
  const [message, setMessage] = useState("");

  const redirect = encodeURIComponent(
    `/events/${eventId}`
  );

  async function handleShare() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: eventTitle,
          text: `Discover ${eventTitle} on D5 Connect.`,
          url: window.location.href,
        });

        setMessage("Event shared.");
      } else {
        await navigator.clipboard.writeText(
          window.location.href
        );

        setMessage("Event link copied!");
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        return;
      }

      setMessage(
        "Unable to share. Copy the browser URL."
      );
    }
  }

  return (
    <div className="space-y-3">
      {registrationOpen ? (
        <Link
          href={`/login?role=job-seeker&redirect=${redirect}`}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-brand-primary px-5 py-4 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
        >
          Register Now
          <ArrowRight size={18} />
        </Link>
      ) : (
        <button
          type="button"
          disabled
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-4 text-sm font-semibold text-slate-400"
        >
          <LockKeyhole size={17} />
          Registration Closed
        </button>
      )}

      <button
        type="button"
        onClick={handleShare}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        <Share2 size={18} />
        Share Event
      </button>

      {message && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 text-xs text-brand-secondary"
        >
          {message.includes("copied") && (
            <CheckCircle2 size={15} />
          )}
          {message}
        </p>
      )}

      <p className="text-center text-xs leading-6 text-slate-500">
        Sign in to your D5 Connect account
        to continue registration.
      </p>
    </div>
  );
}
