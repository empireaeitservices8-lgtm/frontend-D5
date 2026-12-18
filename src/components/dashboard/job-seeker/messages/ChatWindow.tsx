"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
  Send,
  MessageCircle,
  BadgeCheck,
  Building2,
  AlertCircle,
  ShieldCheck,
  ShieldBan,
  Flag,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  MAX_MESSAGE_LENGTH,
  type Conversation,
  type UserReportReason,
} from "@/types/message";

interface ChatWindowProps {
  conversation: Conversation;
  canSend: boolean;
  onBack: () => void;
  onSend: (content: string) => void;
  onBlockToggle?: (currentlyBlocked: boolean) => Promise<void>;
  onReport?: (payload: {
    reason: UserReportReason;
    description?: string;
  }) => Promise<void>;
}

const REPORT_REASONS: Array<{ value: UserReportReason; label: string }> = [
  { value: "SPAM", label: "Spam or Unsolicited Promotion" },
  { value: "HARASSMENT", label: "Harassment or Abusive Behavior" },
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate Content" },
  { value: "SCAM_OR_FRAUD", label: "Scam, Fraud, or Fee Solicitation" },
  { value: "IMPERSONATION", label: "Impersonation / Misleading Identity" },
  { value: "OTHER", label: "Other Policy Violation" },
];

function formatMessageTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

function formatMessageDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export default function ChatWindow({
  conversation,
  canSend,
  onBack,
  onSend,
  onBlockToggle,
  onReport,
}: ChatWindowProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [blocking, setBlocking] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<UserReportReason>("SPAM");
  const [reportDescription, setReportDescription] = useState("");
  const [reporting, setReporting] = useState(false);

  const scrollRef =
    useRef<HTMLDivElement>(null);

  const inputRef =
    useRef<HTMLTextAreaElement>(null);

  const participant =
    conversation.participant;

  useEffect(() => {
    const container = scrollRef.current;

    if (container) {
      container.scrollTop =
        container.scrollHeight;
    }
  }, [conversation.messages.length]);

  const isBlockedByMe = Boolean(conversation.isBlockedByMe);
  const hasBlockedMe = Boolean(conversation.hasBlockedMe);
  const effectiveCanSend = canSend && !isBlockedByMe && !hasBlockedMe;

  function submitMessage() {
    const message = content.trim();

    if (!message || !effectiveCanSend) return;

    setError("");

    try {
      onSend(message);
      setContent("");
      inputRef.current?.focus();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send message."
      );
    }
  }

  async function handleBlockAction() {
    if (!onBlockToggle || blocking) return;
    setError("");
    setNotice("");
    setBlocking(true);
    try {
      await onBlockToggle(isBlockedByMe);
      setNotice(
        isBlockedByMe
          ? `${participant.name} has been unblocked.`
          : `${participant.name} has been blocked.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update block status."
      );
    } finally {
      setBlocking(false);
    }
  }

  async function handleReportSubmit(e: FormEvent) {
    e.preventDefault();
    if (!onReport || reporting) return;
    setError("");
    setNotice("");
    setReporting(true);
    try {
      await onReport({
        reason: reportReason,
        description: reportDescription.trim() || undefined,
      });
      setReportOpen(false);
      setReportDescription("");
      setNotice(
        "Report submitted privately to platform moderation. No action is disclosed to the reported user."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit report."
      );
    } finally {
      setReporting(false);
    }
  }

  function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();
    submitMessage();
  }

  return (
    <section className="flex h-full min-h-0 flex-col bg-[#f8fafc]">

      {/* Chat Header */}

      <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white p-4 sm:p-5">

        <button
          type="button"
          aria-label="Back to conversations"
          onClick={onBack}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <ArrowLeft size={21} />
        </button>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-brand-primary">
          {participant.initials}
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex items-center gap-2">

            <h2 className="truncate font-semibold text-brand-dark">
              {participant.name}
            </h2>

            {participant.isVerified && (
              <BadgeCheck
                size={19}
                className="shrink-0 text-emerald-600"
                aria-label="Demo verified professional"
              />
            )}

          </div>

          <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500">

            {participant.type === "EMPLOYER" && (
              <Building2 size={13} />
            )}

            <span className="truncate">
              {participant.organization ||
                participant.designation}
            </span>

          </p>

        </div>

        {participant.type === "PROFESSIONAL" && (
          <Link
            href={`/professionals/${participant.id}`}
            className="hidden rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-brand-secondary sm:inline-flex"
          >
            View Profile
          </Link>
        )}

        {onBlockToggle && (
          <button
            type="button"
            disabled={blocking}
            onClick={() => void handleBlockAction()}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
              isBlockedByMe
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <ShieldBan size={14} />
            {blocking ? "Updating..." : isBlockedByMe ? "Unblock" : "Block"}
          </button>
        )}

        {onReport && (
          <button
            type="button"
            onClick={() => {
              setError("");
              setReportOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <Flag size={14} />
            Report
          </button>
        )}

      </header>

      {/* Messages Area */}

      <div
        ref={scrollRef}
        role="log"
        aria-label="Conversation messages"
        className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-7"
      >

        <div className="mx-auto mb-7 flex max-w-sm items-start justify-center gap-2 rounded-xl bg-white px-4 py-3 text-center text-[11px] leading-5 text-slate-500">

          <ShieldCheck
            size={16}
            className="mt-0.5 shrink-0 text-brand-secondary"
          />

          Keep conversations professional. Avoid sharing
          passwords, payment details or confidential
          documents through chat.

        </div>

        {conversation.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">

            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-brand-secondary">
              <MessageCircle size={35} />
            </div>

            <h3 className="mt-5 font-semibold text-brand-dark">
              Start a conversation
            </h3>

            <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
              Send a professional introduction to{" "}
              {participant.name}.
            </p>

          </div>
        ) : (
          <div className="space-y-5">

            {conversation.messages.map(
              (message, index) => {
                const isOwn =
                  message.sender === "SELF";

                const previousMessage =
                  conversation.messages[index - 1];

                const date =
                  formatMessageDate(
                    message.createdAt
                  );

                const showDate =
                  !previousMessage ||
                  formatMessageDate(
                    previousMessage.createdAt
                  ) !== date;

                return (
                  <div key={message.id}>

                    {showDate && (
                      <div className="mb-6 flex items-center justify-center">

                        <span className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-[11px] text-slate-500">
                          {date}
                        </span>

                      </div>
                    )}

                    <div
                      className={`flex items-end gap-2 ${
                        isOwn
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >

                      {!isOwn && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-semibold text-brand-primary">
                          {participant.initials}
                        </div>
                      )}

                      <div className="max-w-[85%] sm:max-w-[75%]">

                        <div
                          className={`whitespace-pre-wrap break-words px-4 py-3 text-sm leading-6 shadow-sm ${
                            isOwn
                              ? "rounded-2xl rounded-br-sm bg-brand-primary text-white"
                              : "rounded-2xl rounded-bl-sm border border-slate-100 bg-white text-slate-700"
                          }`}
                        >
                          {message.content}
                        </div>

                        <p
                          className={`mt-1.5 text-[10px] text-slate-400 ${
                            isOwn
                              ? "text-right"
                              : "text-left"
                          }`}
                        >
                          {formatMessageTime(
                            message.createdAt
                          )}

                          {isOwn && " · Demo message"}
                        </p>

                      </div>

                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>

      {/* Message Composer */}

      <footer className="shrink-0 border-t border-slate-200 bg-white p-4 sm:p-5">

        {notice && (
          <div
            role="status"
            className="mb-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700"
          >
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {isBlockedByMe && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <span>
              You have blocked {participant.name}. Unblock to resume sending new messages.
            </span>
            {onBlockToggle && (
              <button
                type="button"
                disabled={blocking}
                onClick={() => void handleBlockAction()}
                className="font-semibold text-brand-primary underline disabled:opacity-50"
              >
                Unblock
              </button>
            )}
          </div>
        )}

        {!isBlockedByMe && hasBlockedMe && (
          <div className="mb-3 rounded-xl bg-slate-100 p-3 text-xs leading-6 text-slate-600">
            You cannot send new messages in this conversation.
          </div>
        )}

        {!isBlockedByMe && !hasBlockedMe && !canSend && (
          <div className="mb-3 rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-700">
            Messaging is unavailable because this
            professional connection is no longer active.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-3"
        >

          <textarea
            ref={inputRef}
            aria-label="Type your message"
            value={content}
            disabled={!effectiveCanSend}
            rows={2}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(event) =>
              setContent(event.target.value)
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                submitMessage();
              }
            }}
            placeholder={
              effectiveCanSend
                ? "Type your message..."
                : "Messaging disabled for this conversation"
            }
            className="max-h-36 min-h-12 flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none focus:border-emerald-500 disabled:opacity-50"
          />

          <button
            type="submit"
            aria-label="Send message"
            disabled={!content.trim() || !effectiveCanSend}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={21} />
          </button>

        </form>

        <div className="mt-2 flex justify-between gap-3 text-[10px] text-slate-400">

          <span>
            Enter to send · Shift + Enter for new line
          </span>

          <span>
            {content.length}/{MAX_MESSAGE_LENGTH}
          </span>

        </div>

      </footer>

      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-labelledby="report-chat-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <h3
                  id="report-chat-title"
                  className="text-lg font-semibold text-brand-dark"
                >
                  Report {participant.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Reports are confidentially reviewed by platform moderators.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close report dialog"
                onClick={() => setReportOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="report-reason"
                  className="text-xs font-semibold text-slate-700"
                >
                  Reason *
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) =>
                    setReportReason(e.target.value as UserReportReason)
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-description"
                  className="text-xs font-semibold text-slate-700"
                >
                  Additional Details (Optional)
                </label>
                <textarea
                  id="report-description"
                  rows={3}
                  maxLength={1000}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Provide any context to help moderators review..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={reporting}
                  onClick={() => setReportOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reporting}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {reporting ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
}