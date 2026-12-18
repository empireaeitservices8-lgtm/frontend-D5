"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageCircle, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  messageService,
  type EmployerMessagingEligibility,
} from "@/services/messageService";
import { ApiError } from "@/lib/api";

interface EmployerMessageButtonProps {
  employerId: string;
}

export default function EmployerMessageButton({
  employerId,
}: EmployerMessageButtonProps) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [eligibility, setEligibility] =
    useState<EmployerMessagingEligibility | null>(null);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    needsPlan?: boolean;
  } | null>(null);

  useEffect(() => {
    if (authLoading || user?.role !== "JOB_SEEKER") {
      return;
    }
    let active = true;
    messageService
      .checkEmployerEligibility(employerId)
      .then((res) => {
        if (active) setEligibility(res.data);
      })
      .catch(() => {
        if (active) setEligibility(null);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user?.role, employerId]);

  if (authLoading || user?.role !== "JOB_SEEKER" || !eligibility?.hasRelationship) {
    return null;
  }

  async function handleClick() {
    if (starting) return;
    setNotice(null);

    if (!eligibility?.hasChatAccess) {
      setNotice({
        message:
          "An active Job Seeker membership with chat access is required to message employers.",
        needsPlan: true,
      });
      return;
    }

    if (eligibility.existingConversationId) {
      router.push(
        `/job-seeker/messages?conversation=${encodeURIComponent(
          eligibility.existingConversationId
        )}`
      );
      return;
    }

    setStarting(true);
    try {
      const conv = await messageService.createConversation(
        { participantId: employerId, type: "EMPLOYER" },
        "job-seeker"
      );
      router.push(
        `/job-seeker/messages?conversation=${encodeURIComponent(conv.data.id)}`
      );
    } catch (err) {
      setNotice({
        message:
          err instanceof Error
            ? err.message
            : "Unable to open conversation with employer.",
        needsPlan: err instanceof ApiError && err.status === 403,
      });
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={starting}
        onClick={() => void handleClick()}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-emerald-100 disabled:opacity-60"
      >
        {starting ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <MessageCircle size={17} />
        )}
        Message Employer
      </button>

      {notice && (
        <div
          role="alert"
          className="max-w-xs rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800"
        >
          <p>{notice.message}</p>
          {notice.needsPlan && (
            <Link
              href="/job-seeker/membership"
              className="mt-1 inline-block font-semibold text-brand-primary underline"
            >
              Upgrade Membership
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

