import { apiRequest } from "@/lib/api";

import type {
  Conversation,
  ChatMessage,
  ConversationFilter,
  CreateConversationPayload,
  SendMessagePayload,
  MessageSummary,
} from "@/types/message";

interface ConversationQuery {
  search?: string;
  filter?: ConversationFilter;
  page?: number;
  limit?: number;
}

interface PaginatedConversations {
  items: Conversation[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PaginatedMessages {
  items: ChatMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}

function createQuery(filters: object) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(
    ([key, value]) => {
      if (
        value !== undefined &&
        value !== ""
      ) {
        params.set(key, String(value));
      }
    }
  );

  const query = params.toString();

  return query ? `?${query}` : "";
}

export type MessageScope = "job-seeker" | "employer";

export const messageService = {
  // Get all conversations

  getConversations(
    filters: ConversationQuery = {},
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<PaginatedConversations>(
      `/${scope}/conversations${createQuery(filters)}`
    );
  },

  // Get message statistics

  getSummary(scope: MessageScope = "job-seeker") {
    return apiRequest<MessageSummary>(
      `/${scope}/conversations/summary`
    );
  },

  // Create or retrieve existing conversation

  createConversation(
    payload: CreateConversationPayload,
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<Conversation>(
      `/${scope}/conversations`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  // Get conversation details

  getConversationDetails(
    conversationId: string,
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<Conversation>(
      `/${scope}/conversations/${encodeURIComponent(
        conversationId
      )}`
    );
  },

  // Get messages using cursor pagination

  getMessages(
    conversationId: string,
    cursor?: string,
    limit = 30,
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<PaginatedMessages>(
      `/${scope}/conversations/${encodeURIComponent(
        conversationId
      )}/messages${createQuery({
        cursor,
        limit,
      })}`
    );
  },

  // Send message

  sendMessage(
    payload: SendMessagePayload,
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<ChatMessage>(
      `/${scope}/conversations/${encodeURIComponent(
        payload.conversationId
      )}/messages`,
      {
        method: "POST",
        body: JSON.stringify({
          content: payload.content,
        }),
      }
    );
  },

  // Mark conversation as read

  markAsRead(
    conversationId: string,
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<null>(
      `/${scope}/conversations/${encodeURIComponent(
        conversationId
      )}/read`,
      {
        method: "PATCH",
      }
    );
  },

  // Mark all conversations as read

  markAllAsRead(scope: MessageScope = "job-seeker") {
    return apiRequest<null>(
      `/${scope}/conversations/read-all`,
      {
        method: "PATCH",
      }
    );
  },
};