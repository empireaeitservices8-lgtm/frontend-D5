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
} from "lucide-react";

import {
  messageService,
  type MessageScope,
} from "@/services/messageService";
import type { Conversation, MessageSummary } from "@/types/message";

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

  useEffect(() => {
    if (activeId && activeUnreadCount > 0) {
      const id = window.setTimeout(() => void markAsRead(activeId), 0);
      return () => window.clearTimeout(id);
    }
  }, [activeId, activeUnreadCount, markAsRead]);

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

        <Link
          href={scope === "employer" ? "/employer/talent" : `${basePath}/network`}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
        >
          <Users size={18} />
          {scope === "employer" ? "Talent Search" : "My Network"}
        </Link>

      </div>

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