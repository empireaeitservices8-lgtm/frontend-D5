"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  MessageSquare,
  MessageCircle,
  Mail,
  Users,
  Info,
  Loader2,
  Search,
  UserCheck,
  X,
  AlertCircle,
} from "lucide-react";

import {
  messageService,
  type MessageScope,
  type ShortlistedCandidateMessageOption,
} from "@/services/messageService";
import { ApiError } from "@/lib/api";
import type {
  Conversation,
  MessageSummary,
  UserReportReason,
} from "@/types/message";

import ConversationList from "./ConversationList";
import ChatWindow from "./ChatWindow";

interface MessagesDashboardProps {
  preview?: boolean;
  initialConversationId?: string;
  scope?: MessageScope;
}

export default function MessagesDashboard({
  preview = false,
  initialConversationId,
  scope = "job-seeker",
}: MessagesDashboardProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [summary, setSummary] = useState<MessageSummary>({
    totalConversations: 0,
    unreadConversations: 0,
    unreadMessages: 0,
  });
  const [initialized, setInitialized] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      const [convRes, summaryRes] = await Promise.all([
        messageService.getConversations({ limit: 50 }, scope),
        messageService.getSummary(scope),
      ]);
      setConversations(convRes.data.items);
      setSummary(summaryRes.data);
    } finally {
      setInitialized(true);
    }
  }, [scope]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadConversations(), 0);
    const interval = window.setInterval(() => {
      void loadConversations();
    }, 8000);
    return () => {
      window.clearTimeout(id);
      window.clearInterval(interval);
    };
  }, [loadConversations]);

  const [selectedId, setSelectedId] =
    useState<string | null>(
      initialConversationId || null
    );

  const [mobileChatOpen, setMobileChatOpen] =
    useState(Boolean(initialConversationId));

  // Employer shortlisted-candidate selector state (EMP-004)
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [shortlistSearch, setShortlistSearch] = useState("");
  const [shortlistLoading, setShortlistLoading] = useState(false);
  const [shortlisted, setShortlisted] = useState<
    ShortlistedCandidateMessageOption[]
  >([]);
  const [employerChatAccess, setEmployerChatAccess] = useState<boolean>(true);
  const [shortlistError, setShortlistError] = useState("");
  const [startingShortlistUserId, setStartingShortlistUserId] = useState<
    string | null
  >(null);

  const activeConversation =
    conversations.find(
      (item) => item.id === selectedId
    );

  const activeId = activeConversation?.id;

  const activeUnreadCount =
    activeConversation?.unreadCount || 0;

  const basePath = preview
    ? "/dev-preview/job-seeker"
    : `/${scope}`;

  const markAsRead = useCallback(
    async (conversationId: string) => {
      try {
        await messageService.markAsRead(conversationId, scope);
        setConversations((prev) =>
          prev.map((item) =>
            item.id === conversationId ? { ...item, unreadCount: 0 } : item
          )
        );
      } catch {
        // non-blocking
      }
    },
    [scope]
  );

  async function markAllAsRead() {
    await messageService.markAllAsRead(scope);
    await loadConversations();
  }

  async function handleSend(content: string) {
    if (!activeConversation) return;
    await messageService.sendMessage(
      {
        conversationId: activeConversation.id,
        content,
      },
      scope
    );
    await loadConversations();
  }

  async function handleBlockToggle(currentlyBlocked: boolean) {
    if (!activeConversation) return;
    if (currentlyBlocked) {
      await messageService.unblockParticipant(activeConversation.id, scope);
    } else {
      await messageService.blockParticipant(activeConversation.id, scope);
    }
    await loadConversations();
  }

  async function handleReport(payload: {
    reason: UserReportReason;
    description?: string;
  }) {
    if (!activeConversation) return;
    await messageService.reportParticipant(
      activeConversation.id,
      payload,
      scope
    );
  }

  useEffect(() => {
    if (activeId && activeUnreadCount > 0) {
      const id = window.setTimeout(() => void markAsRead(activeId), 0);
      return () => window.clearTimeout(id);
    }
  }, [activeId, activeUnreadCount, markAsRead]);

  const loadShortlistedCandidates = useCallback(
    async (queryText: string) => {
      if (scope !== "employer") return;
      setShortlistLoading(true);
      setShortlistError("");
      try {
        const res = await messageService.getShortlistedCandidates(
          queryText.trim() || undefined
        );
        setShortlisted(res.data.items);
        setEmployerChatAccess(res.data.chatAccess);
      } catch (err) {
        setShortlistError(
          err instanceof Error
            ? err.message
            : "Unable to load shortlisted candidates."
        );
      } finally {
        setShortlistLoading(false);
      }
    },
    [scope]
  );

  useEffect(() => {
    if (scope !== "employer" || !shortlistOpen) return;
    const timer = window.setTimeout(() => {
      void loadShortlistedCandidates(shortlistSearch);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [scope, shortlistOpen, shortlistSearch, loadShortlistedCandidates]);

  async function handleSelectShortlisted(
    candidate: ShortlistedCandidateMessageOption
  ) {
    if (startingShortlistUserId) return;
    if (candidate.existingConversationId) {
      setSelectedId(candidate.existingConversationId);
      setMobileChatOpen(true);
      setShortlistOpen(false);
      void markAsRead(candidate.existingConversationId);
      return;
    }

    setStartingShortlistUserId(candidate.userId);
    setShortlistError("");
    try {
      const convRes = await messageService.createConversation(
        { participantId: candidate.userId, type: "PROFESSIONAL" },
        "employer"
      );
      await loadConversations();
      setSelectedId(convRes.data.id);
      setMobileChatOpen(true);
      setShortlistOpen(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setEmployerChatAccess(false);
      }
      setShortlistError(
        err instanceof Error
          ? err.message
          : "Unable to start conversation with candidate."
      );
    } finally {
      setStartingShortlistUserId(null);
    }
  }

  function selectConversation(
    conversationId: string
  ) {
    setSelectedId(conversationId);
    setMobileChatOpen(true);
    void markAsRead(conversationId);
  }

  const stats = [
    {
      label: "Total Conversations",
      value: summary.totalConversations,
      icon: MessageSquare,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Unread Conversations",
      value: summary.unreadConversations,
      icon: Mail,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Unread Messages",
      value: summary.unreadMessages,
      icon: MessageCircle,
      color: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Messages
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Communicate with recruiters and healthcare professionals.
          </p>

        </div>

        <div className="flex flex-wrap items-center gap-3">
          {scope === "employer" && (
            <button
              type="button"
              onClick={() => setShortlistOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-brand-primary hover:bg-emerald-100"
            >
              <UserCheck size={18} />
              Shortlisted Candidates
            </button>
          )}
          <Link
            href={scope === "employer" ? "/employer/talent" : `${basePath}/network`}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
          >
            <Users size={18} />
            {scope === "employer" ? "Talent Search" : "My Network"}
          </Link>
        </div>

      </div>

      {scope === "employer" && shortlistOpen && (
        <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-brand-dark">
                Message Shortlisted Candidates
              </h2>
              <p className="text-xs text-slate-500">
                Select a shortlisted, interviewing, or selected applicant to
                open or start a conversation.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close shortlisted candidates"
              onClick={() => setShortlistOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>

          {!employerChatAccess && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <span>
                Your current plan does not include direct candidate messaging.
                Upgrade to Business or Enterprise to initiate chats.
              </span>
              <Link
                href="/employer/membership"
                className="font-semibold text-brand-primary underline"
              >
                Upgrade Membership
              </Link>
            </div>
          )}

          {shortlistError && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle size={15} />
              <span>{shortlistError}</span>
            </div>
          )}

          <div className="relative mt-3">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={shortlistSearch}
              onChange={(e) => setShortlistSearch(e.target.value)}
              placeholder="Search shortlisted candidates by name, designation, or specialty..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {shortlistLoading ? (
              <div className="flex items-center justify-center py-6 text-xs text-slate-500">
                <Loader2 size={16} className="mr-2 animate-spin text-brand-secondary" />
                Loading shortlisted candidates...
              </div>
            ) : shortlisted.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                No shortlisted applicants match your search.
              </div>
            ) : (
              shortlisted.map((c) => (
                <div
                  key={c.userId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-dark">
                      {c.fullName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {c.designation} · {c.jobTitle} ({c.applicationStatus.replace(/_/g, " ")})
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={
                      startingShortlistUserId === c.userId ||
                      (!c.existingConversationId && !employerChatAccess)
                    }
                    onClick={() => void handleSelectShortlisted(c)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {startingShortlistUserId === c.userId ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <MessageCircle size={14} />
                    )}
                    {c.existingConversationId ? "Open Chat" : "Start Chat"}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Subtitle / Actions for Scope */}

      {scope === "employer" && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <Info size={20} className="mt-0.5 shrink-0 text-emerald-700" />
          <p className="text-xs leading-6 text-emerald-800">
            Communicate directly with shortlisted candidates and healthcare professionals.
          </p>
        </div>
      )}

      {scope !== "employer" && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <Info size={20} className="mt-0.5 shrink-0 text-emerald-700" />
          <p className="text-xs leading-6 text-emerald-800">
            Communicate directly with healthcare employers and your professional connections.
          </p>
        </div>
      )}

      {/* Message Statistics */}

      <section className="grid gap-4 sm:grid-cols-3">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >

              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={24} />
              </div>

              <div>

                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>

                <p className="mt-2 text-2xl font-semibold text-brand-dark">
                  {initialized ? stat.value : "—"}
                </p>

              </div>

            </div>
          );
        })}

      </section>

      {/* Main Messaging Interface */}

      <section className="h-[680px] min-h-[360px] max-h-[85dvh] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:min-h-[500px]">

        {!initialized ? (
          <div className="flex h-full items-center justify-center gap-3 text-sm text-slate-500">

            <Loader2
              size={24}
              className="animate-spin text-brand-secondary"
            />

            Loading conversations...

          </div>
        ) : (
          <div className="grid h-full min-h-0 lg:grid-cols-[330px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">

            {/* Conversation Sidebar */}

            <div
              className={`h-full min-h-0 border-r border-slate-200 ${
                mobileChatOpen && activeConversation
                  ? "hidden lg:block"
                  : "block"
              }`}
            >

              <ConversationList
                conversations={conversations}
                selectedId={selectedId}
                onSelect={selectConversation}
                onMarkAllAsRead={markAllAsRead}
                scope={scope}
              />

            </div>

            {/* Chat Window */}

            <div
              className={`h-full min-h-0 min-w-0 ${
                mobileChatOpen && activeConversation
                  ? "block"
                  : "hidden lg:block"
              }`}
            >

              {activeConversation ? (
                <ChatWindow
                  key={activeConversation.id}
                  conversation={activeConversation}
                  canSend={true}
                  onBack={() =>
                    setMobileChatOpen(false)
                  }
                  onSend={(content) => {
                    void handleSend(content);
                  }}
                  onBlockToggle={
                    preview ? undefined : handleBlockToggle
                  }
                  onReport={preview ? undefined : handleReport}
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-slate-50 px-6 text-center">

                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-brand-secondary">

                    <MessageCircle
                      size={43}
                      strokeWidth={1.5}
                    />

                  </div>

                  <h2 className="mt-6 text-xl font-semibold text-brand-dark">
                    Your professional conversations
                  </h2>

                  <p className="mt-3 max-w-sm text-sm leading-7 text-slate-500">
                    Select a conversation to communicate
                    with healthcare recruiters and your
                    professional connections.
                  </p>

                  <Link
                    href={scope === "employer" ? "/employer/talent" : `${basePath}/network`}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
                  >
                    <Users size={18} />
                    {scope === "employer" ? "Browse Talent Search" : "Explore My Network"}
                  </Link>

                </div>
              )}

            </div>

          </div>
        )}

      </section>

    </div>
  );
}