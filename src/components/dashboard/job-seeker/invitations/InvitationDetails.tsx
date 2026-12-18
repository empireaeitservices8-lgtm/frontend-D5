
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  X,
  Building2,
  MapPin,
  BriefcaseBusiness,
  Wallet,
  Clock3,
  CheckCircle2,
  MessageSquare,
  MessageCircle,
  Loader2,
  UserRound,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import { messageService } from "@/services/messageService";
import { ApiError } from "@/lib/api";

import type {
  JobInvitation,
  InvitationResponsePayload,
} from "@/types/invitation";

import {
  invitationStatusConfig,
} from "@/types/invitation";

interface InvitationDetailsProps {
  invitation: JobInvitation;

  onClose: () => void;

  onRespond: (
    invitationId: string,
    payload: InvitationResponsePayload
  ) => void | Promise<void>;
}

export default function InvitationDetails({
  invitation,
  onClose,
  onRespond,
}: InvitationDetailsProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [responseMessage, setResponseMessage] =
    useState("");

  const [decision, setDecision] = useState<
    "ACCEPTED" | "DECLINED" | null
  >(null);

  const [startingChat, setStartingChat] = useState(false);
  const [chatError, setChatError] = useState<{
    message: string;
    needsPlan?: boolean;
  } | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => dialog?.close();
  }, []);

  const status =
    invitationStatusConfig[invitation.status];

  const salaryFormatter = new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: invitation.currency,
      maximumFractionDigits: 0,
    }
  );

  function formatDate(value: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(new Date(value));
  }

  async function handleMessageEmployer() {
    if (!invitation.employerId || startingChat) return;
    setStartingChat(true);
    setChatError(null);
    try {
      const conv = await messageService.createConversation(
        {
          participantId: invitation.employerId,
          type: "EMPLOYER",
        },
        "job-seeker"
      );
      onClose();
      router.push(
        `/job-seeker/messages?conversation=${encodeURIComponent(conv.data.id)}`
      );
    } catch (err) {
      const needsPlan = err instanceof ApiError && err.status === 403;
      setChatError({
        message:
          err instanceof Error
            ? err.message
            : "Unable to start conversation with employer.",
        needsPlan,
      });
    } finally {
      setStartingChat(false);
    }
  }

  async function handleResponse() {
    if (!decision) return;

    try {
      setError("");

      await onRespond(invitation.id, {
        status: decision,
        responseMessage:
          responseMessage.trim() || undefined,
      });

      setDecision(null);
      setResponseMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to respond to invitation."
      );
    }
  }

  const jobInformation = [
    {
      label: "Location",
      value: invitation.location,
      icon: MapPin,
    },
    {
      label: "Employment Type",
      value: invitation.jobType.replaceAll("_", " "),
      icon: BriefcaseBusiness,
    },
    {
      label: "Salary Range",
      value:
        `${salaryFormatter.format(invitation.salaryMin)} – ` +
        salaryFormatter.format(invitation.salaryMax),
      icon: Wallet,
    },
    {
      label: "Experience",
      value: invitation.experience,
      icon: Clock3,
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="invitation-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50"
    >

      {/* Header */}

      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-6">

        <div>
          <h2
            id="invitation-details-title"
            className="text-xl font-semibold text-brand-dark"
          >
            Job Invitation
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Review your recruitment opportunity.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close invitation"
          onClick={onClose}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={23} />
        </button>

      </header>

      <div className="space-y-7 p-6">

        {/* Job Heading */}

        <section className="rounded-2xl bg-emerald-50 p-5">

          <div className="flex items-start gap-4">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-brand-secondary">
              <Building2 size={27} />
            </div>

            <div>
              <h3 className="text-xl font-semibold text-brand-dark">
                {invitation.jobTitle}
              </h3>

              <p className="mt-1 text-sm text-slate-600">
                {invitation.employerName}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                >
                  {status.label}
                </span>

                {invitation.employerId && (
                  <button
                    type="button"
                    disabled={startingChat}
                    onClick={() => void handleMessageEmployer()}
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

              {chatError && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border border-amber-200 bg-white p-3 text-xs text-amber-800"
                >
                  <p>{chatError.message}</p>
                  {chatError.needsPlan && (
                    <Link
                      href="/job-seeker/membership"
                      className="mt-1.5 inline-block font-semibold text-brand-primary underline"
                    >
                      View Job Seeker Membership Plans
                    </Link>
                  )}
                </div>
              )}
            </div>

          </div>

        </section>

        {/* Job Overview */}

        <section>
          <h3 className="font-semibold text-brand-dark">
            Job Overview
          </h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">

            {jobInformation.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <Icon
                    size={21}
                    className="text-brand-secondary"
                  />

                  <p className="mt-3 text-xs text-slate-500">
                    {item.label}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-brand-dark">
                    {item.value}
                  </p>
                </div>
              );
            })}

          </div>
        </section>

        {/* Recruiter */}

        <section>

          <h3 className="font-semibold text-brand-dark">
            Recruiter Information
          </h3>

          <div className="mt-4 flex items-center gap-4 rounded-xl border border-slate-200 p-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">
              <UserRound size={23} />
            </div>

            <div>
              <p className="text-sm font-semibold text-brand-dark">
                {invitation.recruiterName}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {invitation.recruiterDesignation}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {invitation.employerName}
              </p>
            </div>

          </div>

        </section>

        {/* Message */}

        <section>
          <h3 className="flex items-center gap-2 font-semibold text-brand-dark">
            <MessageSquare
              size={19}
              className="text-brand-secondary"
            />
            Invitation Message
          </h3>

          <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-7 text-slate-600">
            {invitation.message}
          </p>
        </section>

        {/* Requirements */}

        <section>
          <h3 className="font-semibold text-brand-dark">
            Job Requirements
          </h3>

          <div className="mt-4 space-y-3">

            {invitation.requirements.map(
              (requirement, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-brand-secondary"
                  />

                  <p className="text-sm leading-6 text-slate-600">
                    {requirement}
                  </p>
                </div>
              )
            )}

          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/job-seeker/jobs/${invitation.jobId}`}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
            >
              View Full Job Description
              <ArrowUpRight size={16} />
            </Link>
            {invitation.hasApplied ? (
              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 size={14} />
                Already Applied
              </span>
            ) : (
              invitation.status !== "DECLINED" &&
              invitation.status !== "EXPIRED" &&
              invitation.status !== "CANCELLED" && (
                <Link
                  href={`/job-seeker/jobs/${invitation.jobId}?apply=1`}
                  onClick={onClose}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Apply Through Application Form
                  <ArrowUpRight size={14} />
                </Link>
              )
            )}
          </div>
        </section>

        {/* Invitation Dates */}

        <section className="grid gap-3 sm:grid-cols-2">

          <div className="rounded-xl bg-slate-50 p-4">

            <CalendarDays
              size={20}
              className="text-brand-secondary"
            />

            <p className="mt-3 text-xs text-slate-500">
              Received On
            </p>

            <p className="mt-1 text-sm font-semibold">
              {formatDate(invitation.receivedAt)}
            </p>

          </div>

          <div className="rounded-xl bg-slate-50 p-4">

            <Clock3
              size={20}
              className="text-brand-secondary"
            />

            <p className="mt-3 text-xs text-slate-500">
              Response Deadline
            </p>

            <p className="mt-1 text-sm font-semibold">
              {formatDate(invitation.expiresAt)}
            </p>

          </div>

        </section>

        {/* Response Section */}

        {invitation.status === "PENDING" ? (
          <section className="rounded-2xl border border-slate-200 p-5">

            <h3 className="font-semibold text-brand-dark">
              Respond to Invitation
            </h3>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              Let the employer know whether you are
              interested in this opportunity.
            </p>

            {!decision ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={() => setDecision("ACCEPTED")}
                  className="rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
                >
                  Accept Invitation
                </button>

                <button
                  type="button"
                  onClick={() => setDecision("DECLINED")}
                  className="rounded-xl border border-red-200 px-5 py-3.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  Decline Invitation
                </button>

              </div>
            ) : (
              <div className="mt-5 space-y-4">

                <div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  {decision === "ACCEPTED"
                    ? "Confirm that you are interested in discussing this opportunity with the employer."
                    : "Confirm that you are not interested in this opportunity."}
                </div>

                <div>
                  <label
                    htmlFor="response-message"
                    className="text-sm font-medium text-brand-dark"
                  >
                    Response Message (Optional)
                  </label>

                  <textarea
                    id="response-message"
                    value={responseMessage}
                    maxLength={1000}
                    rows={4}
                    onChange={(e) =>
                      setResponseMessage(e.target.value)
                    }
                    placeholder="Write a message to the recruiter..."
                    className="mt-2 w-full resize-y rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-emerald-500"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {responseMessage.length}/1000
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={() => {
                      setDecision(null);
                      setError("");
                    }}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleResponse}
                    className={`rounded-xl px-5 py-3 text-sm font-semibold text-white ${
                      decision === "ACCEPTED"
                        ? "bg-brand-primary"
                        : "bg-red-600"
                    }`}
                  >
                    {decision === "ACCEPTED"
                      ? "Confirm Acceptance"
                      : "Confirm Decline"}
                  </button>

                </div>

              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mt-4 text-sm text-red-600"
              >
                {error}
              </p>
            )}

          </section>
        ) : (
          <section className="rounded-xl bg-slate-50 p-5">

            <h3 className="font-semibold text-brand-dark">
              Invitation {status.label}
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {invitation.status === "ACCEPTED"
                ? "You have accepted this invitation. Complete your formal application (resume, credentials & membership check) to enter the employer's applicant pipeline."
                : invitation.status === "DECLINED"
                  ? "You have declined this invitation."
                  : "This invitation is no longer available for a response."}
            </p>
            {invitation.status === "ACCEPTED" && !invitation.hasApplied && (
              <Link
                href={`/job-seeker/jobs/${invitation.jobId}?apply=1`}
                onClick={onClose}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-secondary"
              >
                Proceed to Job Application
                <ArrowUpRight size={15} />
              </Link>
            )}

          </section>
        )}

      </div>
    </dialog>
  );
}
