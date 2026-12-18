"use client";

import {
  useState,
} from "react";

import {
  Search,
  MessageSquare,
  Building2,
  Users,
  CheckCheck,
} from "lucide-react";

import type {
  Conversation,
  ConversationFilter,
} from "@/types/message";

interface ConversationListProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (conversationId: string) => void;
  onMarkAllAsRead: () => void;
  scope?: "job-seeker" | "employer";
  typingMap?: Record<string, boolean>;
}

const jobSeekerFilters: {
  value: ConversationFilter;
  label: string;
}[] = [
  {
    value: "ALL",
    label: "All",
  },
  {
    value: "UNREAD",
    label: "Unread",
  },
  {
    value: "EMPLOYER",
    label: "Employers",
  },
  {
    value: "PROFESSIONAL",
    label: "Connections",
  },
];

const employerFilters: {
  value: ConversationFilter;
  label: string;
}[] = [
  {
    value: "ALL",
    label: "All",
  },
  {
    value: "UNREAD",
    label: "Unread",
  },
  {
    value: "PROFESSIONAL",
    label: "Candidates",
  },
];

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export default function ConversationList({
  conversations,
  selectedId,
  onSelect,
  onMarkAllAsRead,
  scope = "job-seeker",
  typingMap = {},
}: ConversationListProps) {
  const filters = scope === "employer" ? employerFilters : jobSeekerFilters;
  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<ConversationFilter>("ALL");

  const filteredConversations = conversations
    .filter((conversation) => {
      const query = search.trim().toLowerCase();

      const lastMessage =
        conversation.messages.at(-1);

      const matchesSearch =
        !query ||
        [
          conversation.participant.name,
          conversation.participant.designation,
          conversation.participant.organization || "",
          lastMessage?.content || "",
        ].some((value) =>
          value.toLowerCase().includes(query)
        );

      const matchesFilter =
        filter === "ALL" ||
        (
          filter === "UNREAD" &&
          conversation.unreadCount > 0
        ) ||
        conversation.participant.type === filter;

      return matchesSearch && matchesFilter;
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    );

  return (
    <aside className="flex h-full min-h-0 flex-col bg-white">

      <div className="border-b border-slate-100 p-5">

        <div className="flex items-center justify-between">

          <h2 className="text-lg font-semibold text-brand-dark">
            Conversations
          </h2>

          <button
            type="button"
            title="Mark all as read"
            aria-label="Mark all conversations as read"
            onClick={onMarkAllAsRead}
            className="rounded-lg p-2 text-slate-500 hover:bg-emerald-50 hover:text-brand-secondary"
          >
            <CheckCheck size={21} />
          </button>

        </div>

        <div className="relative mt-4">

          <Search
            size={18}
            className="absolute left-3 top-3.5 text-slate-400"
          />

          <input
            aria-label="Search conversations"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search messages..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
          />

        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto">

          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() =>
                setFilter(item.value)
              }
              className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-semibold ${
                filter === item.value
                  ? "bg-emerald-50 text-brand-primary"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}

        </div>

      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">

        {filteredConversations.length > 0 ? (
          filteredConversations.map((conversation) => {
            const participant =
              conversation.participant;

            const lastMessage =
              conversation.messages.at(-1);

            const isSelected =
              selectedId === conversation.id;

            return (
              <button
                key={conversation.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onSelect(conversation.id)
                }
                className={`flex w-full items-start gap-3 border-b border-slate-100 border-l-4 p-4 text-left transition-colors ${
                  isSelected
                    ? "border-l-emerald-600 bg-emerald-50/70"
                    : "border-l-transparent hover:bg-slate-50"
                }`}
              >

                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-brand-primary">
                  {participant.initials}
                  {participant.isOnline && (
                    <span
                      title="Online"
                      className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex items-center justify-between gap-2">

                    <h3 className="truncate text-sm font-semibold text-brand-dark">
                      {participant.name}
                    </h3>

                    <span className="shrink-0 text-[10px] text-slate-400">
                      {formatTime(conversation.updatedAt)}
                    </span>

                  </div>

                  <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-slate-500">

                    {participant.type === "EMPLOYER" ? (
                      <Building2 size={12} />
                    ) : (
                      <Users size={12} />
                    )}

                    <span className="truncate">
                      {participant.organization ||
                        participant.designation}
                    </span>

                  </p>

                  <div className="mt-2 flex items-center gap-2">

                    <p
                      className={`flex-1 truncate text-xs ${
                        typingMap[conversation.id]
                          ? "font-medium italic text-emerald-700"
                          : conversation.unreadCount > 0
                            ? "font-semibold text-slate-700"
                            : "text-slate-500"
                      }`}
                    >
                      {typingMap[conversation.id]
                        ? "Typing..."
                        : lastMessage
                          ? `${lastMessage.sender === "SELF" ? "You: " : ""}${
                              lastMessage.content ||
                              (lastMessage.attachment
                                ? `Attachment: ${lastMessage.attachment.fileName}`
                                : "")
                            }`
                          : "Start a conversation"}
                    </p>

                    {conversation.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-secondary px-1.5 text-[10px] font-semibold text-white">
                        {conversation.unreadCount}
                      </span>
                    )}

                  </div>

                </div>

              </button>
            );
          })
        ) : (
          <div className="px-5 py-14 text-center">

            <MessageSquare
              size={35}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 text-sm font-semibold text-brand-dark">
              No conversations found
            </h3>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              Try changing your search or filters.
            </p>

          </div>
        )}

      </div>

    </aside>
  );
}