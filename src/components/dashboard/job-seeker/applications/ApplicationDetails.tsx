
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
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  AlertTriangle,
  CalendarClock,
  MessageCircle,
  Loader2,
} from "lucide-react";

import { messageService } from "@/services/messageService";
import { ApiError } from "@/lib/api";
import type {
  JobApplication,
} from "@/types/jobApplication";

import {
  applicationStatuses,
  recruitmentStages,
  canWithdrawApplication,
} from "@/constants/applicationStatuses";

import ApplicationStatusBadge from "./ApplicationStatusBadge";

interface ApplicationDetailsProps {
  application: JobApplication;
  onClose: () => void;
  onWithdraw: (applicationId: string) => void;
}

export default function ApplicationDetails({
  application,
  onClose,
  onWithdraw,
}: ApplicationDetailsProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [confirmWithdrawal, setConfirmWithdrawal] =
    useState(false);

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

  const currentStage = recruitmentStages.indexOf(
    application.status
  );

  const isTerminal =
    application.status === "REJECTED" ||
    application.status === "WITHDRAWN";

  function formatDate(value: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(new Date(value));
  }

  async function handleMessageEmployer() {
    if (!application.employerId || startingChat) return;
    setStartingChat(true);
    setChatError(null);
    try {
      const conv = await messageService.createConversation(
        {
          participantId: application.employerId,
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
            : "Unable to open conversation with employer.",
        needsPlan,
      });
    } finally {
      setStartingChat(false);
    }
  }

  function handleWithdrawal() {
    try {
      onWithdraw(application.id);
      setConfirmWithdrawal(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to withdraw application."
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="application-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50"
    >

      {/* Modal Header */}

      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-6">
        <div>
          <h2
            id="application-details-title"
            className="text-xl font-semibold text-brand-dark"
          >
            Application Details
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Track your recruitment progress.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close application details"
          onClick={onClose}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={22} />
        </button>
      </header>

      <div className="space-y-7 p-6">

        {/* Job Information */}

        <section className="rounded-2xl bg-emerald-50 p-5">
          <div className="flex items-start gap-4">

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-brand-secondary">
              <Building2 size={26} />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-brand-dark">
                {application.jobTitle}
              </h3>

              <p className="mt-1 text-sm text-slate-600">
                {application.employerName}
              </p>

              <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <MapPin size={15} />
                {application.location}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <ApplicationStatusBadge
                  status={application.status}
                />

                {application.employerId && (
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

        {/* Application Dates */}

        <section className="grid gap-4 sm:grid-cols-2">

          <div className="rounded-xl border border-slate-200 p-4">
            <CalendarDays
              size={20}
              className="text-brand-secondary"
            />

            <p className="mt-3 text-xs text-slate-500">
              Applied On
            </p>

            <p className="mt-1 text-sm font-semibold">
              {formatDate(application.appliedAt)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <Clock3
              size={20}
              className="text-brand-secondary"
            />

            <p className="mt-3 text-xs text-slate-500">
              Last Updated
            </p>

            <p className="mt-1 text-sm font-semibold">
              {formatDate(application.updatedAt)}
            </p>
          </div>

        </section>

        {/* Current Status */}

        <section>
          <h3 className="font-semibold text-brand-dark">
            Current Status
          </h3>

          <div className="mt-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            {
              applicationStatuses[application.status]
                .description
            }
          </div>
        </section>

        {/* Recruitment Timeline */}

        {!isTerminal && (
          <section>
            <h3 className="font-semibold text-brand-dark">
              Recruitment Progress
            </h3>

            <div className="mt-5">

              {recruitmentStages.map((stage, index) => {
                const completed = index < currentStage;
                const active = index === currentStage;

                return (
                  <div
                    key={stage}
                    className="relative flex gap-4 pb-7 last:pb-0"
                  >

                    {index !== recruitmentStages.length - 1 && (
                      <div
                        className={`absolute bottom-0 left-[17px] top-9 w-px ${
                          completed
                            ? "bg-emerald-300"
                            : "bg-slate-200"
                        }`}
                      />
                    )}

                    <div
                      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        completed || active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 size={20} />
                      ) : active ? (
                        <Clock3 size={19} />
                      ) : (
                        <Circle size={17} />
                      )}
                    </div>

                    <div className="pt-1">
                      <p
                        className={`text-sm font-semibold ${
                          completed || active
                            ? "text-brand-dark"
                            : "text-slate-400"
                        }`}
                      >
                        {applicationStatuses[stage].label}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {active
                          ? "Current stage"
                          : completed
                            ? "Previous stage"
                            : "Pending"}
                      </p>
                    </div>

                  </div>
                );
              })}

            </div>

            <p className="mt-4 text-xs leading-6 text-slate-400">
              This timeline represents the standard recruitment
              workflow, not a verified history of employer actions.
            </p>
          </section>
        )}

        {/* Interview Details */}

        {application.status === "INTERVIEW_SCHEDULED" && (
          <section className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">

            <CalendarClock
              size={24}
              className="text-indigo-600"
            />

            <h3 className="mt-3 font-semibold text-brand-dark">
              Interview Details
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Interview date, time, location and meeting
              instructions will be provided through the
              employer recruitment service.
            </p>

          </section>
        )}

        {/* Cover Letter */}

        <section>
          <h3 className="flex items-center gap-2 font-semibold text-brand-dark">
            <FileText
              size={19}
              className="text-brand-secondary"
            />
            Cover Letter
          </h3>

          <div className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-slate-200 p-4 text-sm leading-7 text-slate-600">
            {application.coverLetter ||
              "No cover letter was provided."}
          </div>
        </section>

        {/* Withdrawal */}

        {canWithdrawApplication(application.status) && (
          <section className="rounded-xl border border-red-100 p-5">

            <h3 className="font-semibold text-brand-dark">
              Withdraw Application
            </h3>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              If you are no longer interested in this position,
              you can withdraw your application.
            </p>

            {!confirmWithdrawal ? (
              <button
                type="button"
                onClick={() => setConfirmWithdrawal(true)}
                className="mt-4 rounded-xl border border-red-200 px-4 py-3 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                Withdraw Application
              </button>
            ) : (
              <div className="mt-4 rounded-xl bg-red-50 p-4">

                <div className="flex items-start gap-3">
                  <AlertTriangle
                    size={21}
                    className="shrink-0 text-red-600"
                  />

                  <p className="text-sm leading-6 text-red-700">
                    Are you sure you want to withdraw this
                    application? You cannot undo this action.
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmWithdrawal(false)
                    }
                    className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleWithdrawal}
                    className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Confirm Withdrawal
                  </button>

                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mt-3 text-xs text-red-600"
              >
                {error}
              </p>
            )}

          </section>
        )}

      </div>
    </dialog>
  );
}
