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
} from "lucide-react";

import {
  MAX_MESSAGE_LENGTH,
  type Conversation,
} from "@/types/message";

interface ChatWindowProps {
  conversation: Conversation;
  canSend: boolean;
  onBack: () => void;
  onSend: (content: string) => void;
}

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
}: ChatWindowProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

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

  function submitMessage() {
    const message = content.trim();

    if (!message || !canSend) return;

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

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {!canSend && (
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
            disabled={!canSend}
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
            placeholder="Type your message..."
            className="max-h-36 min-h-12 flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none focus:border-emerald-500 disabled:opacity-50"
          />

          <button
            type="submit"
            aria-label="Send message"
            disabled={!content.trim() || !canSend}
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

    </section>
  );
}