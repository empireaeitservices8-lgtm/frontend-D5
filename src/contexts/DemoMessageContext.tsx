"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  createDemoConversations,
} from "@/constants/demoMessages";

import {
  useDemoNetwork,
} from "@/contexts/DemoNetworkContext";

import {
  MAX_MESSAGE_LENGTH,
  type Conversation,
  type ChatMessage,
  type MessageSummary,
  type SendMessagePayload,
} from "@/types/message";

interface DemoMessageContextType {
  conversations: Conversation[];
  summary: MessageSummary;
  initialized: boolean;

  sendMessage: (
    payload: SendMessagePayload
  ) => void;

  markAsRead: (
    conversationId: string
  ) => void;

  markAllAsRead: () => void;

  startProfessionalConversation: (
    professionalId: string
  ) => string;

  canSendMessage: (
    conversationId: string
  ) => boolean;
}

const DemoMessageContext =
  createContext<DemoMessageContextType | null>(
    null
  );

export function DemoMessageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { professionals } = useDemoNetwork();

  const [conversations, setConversations] =
    useState<Conversation[]>([]);

  const [initialized, setInitialized] =
    useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setConversations(createDemoConversations());
      setInitialized(true);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const summary: MessageSummary = {
    totalConversations: conversations.length,

    unreadConversations: conversations.filter(
      (item) => item.unreadCount > 0
    ).length,

    unreadMessages: conversations.reduce(
      (total, item) => total + item.unreadCount,
      0
    ),
  };

  function canSendMessage(
    conversationId: string
  ) {
    const conversation = conversations.find(
      (item) => item.id === conversationId
    );

    if (!conversation) return false;

    if (
      conversation.participant.type === "EMPLOYER"
    ) {
      return true;
    }

    return professionals.some(
      (professional) =>
        professional.id ===
          conversation.participant.id &&
        professional.connectionStatus === "CONNECTED"
    );
  }

  function sendMessage(
    payload: SendMessagePayload
  ) {
    const content = payload.content.trim();

    if (!content) {
      throw new Error(
        "Please enter a message."
      );
    }

    if (content.length > MAX_MESSAGE_LENGTH) {
      throw new Error(
        `Message must not exceed ${MAX_MESSAGE_LENGTH} characters.`
      );
    }

    if (!canSendMessage(payload.conversationId)) {
      throw new Error(
        "Messaging is not available for this conversation."
      );
    }

    const now = new Date().toISOString();

    const message: ChatMessage = {
      id: crypto.randomUUID(),
      conversationId: payload.conversationId,
      sender: "SELF",
      content,
      createdAt: now,
    };

    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === payload.conversationId
          ? {
              ...conversation,
              messages: [
                ...conversation.messages,
                message,
              ],
              updatedAt: now,
            }
          : conversation
      )
    );
  }

  function markAsRead(
    conversationId: string
  ) {
    const now = new Date().toISOString();

    setConversations((previous) =>
      previous.map((conversation) => {
        if (
          conversation.id !== conversationId ||
          conversation.unreadCount === 0
        ) {
          return conversation;
        }

        return {
          ...conversation,
          unreadCount: 0,

          messages: conversation.messages.map(
            (message) =>
              message.sender === "OTHER" &&
              !message.readAt
                ? {
                    ...message,
                    readAt: now,
                  }
                : message
          ),
        };
      })
    );
  }

  function markAllAsRead() {
    const now = new Date().toISOString();

    setConversations((previous) =>
      previous.map((conversation) => ({
        ...conversation,
        unreadCount: 0,

        messages: conversation.messages.map(
          (message) =>
            message.sender === "OTHER" &&
            !message.readAt
              ? {
                  ...message,
                  readAt: now,
                }
              : message
        ),
      }))
    );
  }

  function startProfessionalConversation(
    professionalId: string
  ) {
    if (!initialized) {
      throw new Error(
        "Messaging is still loading."
      );
    }

    const professional = professionals.find(
      (item) => item.id === professionalId
    );

    if (
      !professional ||
      professional.connectionStatus !== "CONNECTED"
    ) {
      throw new Error(
        "You must be connected with this professional before sending messages."
      );
    }

    const existing = conversations.find(
      (item) =>
        item.participant.id === professionalId &&
        item.participant.type === "PROFESSIONAL"
    );

    if (existing) {
      return existing.id;
    }

    const now = new Date().toISOString();

    const conversationId =
      `professional-${professionalId}`;

    const conversation: Conversation = {
      id: conversationId,

      participant: {
        id: professional.id,
        name: professional.fullName,
        initials: professional.initials,
        designation: professional.designation,
        profileImage: professional.profileImage,
        type: "PROFESSIONAL",
        isVerified: professional.isVerified,
      },

      messages: [],
      unreadCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    setConversations((previous) =>
      previous.some(
        (item) => item.id === conversationId
      )
        ? previous
        : [conversation, ...previous]
    );

    return conversationId;
  }

  return (
    <DemoMessageContext.Provider
      value={{
        conversations,
        summary,
        initialized,
        sendMessage,
        markAsRead,
        markAllAsRead,
        startProfessionalConversation,
        canSendMessage,
      }}
    >
      {children}
    </DemoMessageContext.Provider>
  );
}

export function useDemoMessage() {
  const context = useContext(
    DemoMessageContext
  );

  if (!context) {
    throw new Error(
      "useDemoMessage must be used inside DemoMessageProvider."
    );
  }

  return context;
}