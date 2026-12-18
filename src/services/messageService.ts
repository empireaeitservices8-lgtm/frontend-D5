import { apiRequest, API_URL, ApiError } from "@/lib/api";

import type {
  Conversation,
  ChatMessage,
  ConversationFilter,
  CreateConversationPayload,
  SendMessagePayload,
  MessageSummary,
  UserReportReason,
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

export interface EmployerMessagingEligibility {
  canMessage: boolean;
  hasRelationship: boolean;
  hasChatAccess: boolean;
  existingConversationId: string | null;
}

export interface ShortlistedCandidateMessageOption {
  jobSeekerId: string;
  userId: string;
  fullName: string;
  initials: string;
  designation: string;
  specialty: string;
  jobTitle: string;
  applicationStatus: string;
  existingConversationId: string | null;
}

export interface ShortlistedCandidatesResponse {
  chatAccess: boolean;
  hasActivePlan: boolean;
  items: ShortlistedCandidateMessageOption[];
}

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

  // Check whether current job seeker can message an employer
  checkEmployerEligibility(employerId: string) {
    return apiRequest<EmployerMessagingEligibility>(
      `/job-seeker/conversations/employer-eligibility/${encodeURIComponent(
        employerId
      )}`
    );
  },

  // List shortlisted applicants for employer messaging picker
  getShortlistedCandidates(search?: string) {
    return apiRequest<ShortlistedCandidatesResponse>(
      `/employer/conversations/shortlisted-candidates${createQuery({ search })}`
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

  // Send message (text JSON or multipart attachment with upload progress)

  sendMessage(
    payload: SendMessagePayload,
    scope: MessageScope = "job-seeker",
    onProgress?: (percent: number) => void
  ) {
    const endpoint = `/${scope}/conversations/${encodeURIComponent(
      payload.conversationId
    )}/messages`;

    if (payload.attachment) {
      const formData = new FormData();
      if (payload.content.trim()) {
        formData.append("content", payload.content.trim());
      }
      if (payload.clientMessageId) {
        formData.append("clientMessageId", payload.clientMessageId);
      }
      formData.append("attachment", payload.attachment);

      return new Promise<{ success: boolean; message: string; data: ChatMessage }>(
        (resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", `${API_URL}${endpoint}`);
          xhr.withCredentials = true;

          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable && onProgress) {
              const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
              onProgress(pct);
            }
          };

          xhr.onload = () => {
            try {
              const parsed = JSON.parse(xhr.responseText || "{}");
              if (xhr.status >= 200 && xhr.status < 300) {
                resolve(parsed);
              } else {
                reject(
                  new ApiError(
                    parsed?.message || "Failed to upload attachment.",
                    xhr.status
                  )
                );
              }
            } catch {
              reject(new ApiError("Invalid upload response from server.", xhr.status));
            }
          };

          xhr.onerror = () => {
            reject(
              new ApiError("Network error while uploading attachment.", 0)
            );
          };

          xhr.send(formData);
        }
      );
    }

    return apiRequest<ChatMessage>(endpoint, {
      method: "POST",
      body: JSON.stringify({
        content: payload.content,
        ...(payload.clientMessageId
          ? { clientMessageId: payload.clientMessageId }
          : {}),
      }),
    });
  },

  getAttachmentUrl(
    conversationId: string,
    messageId: string,
    scope: MessageScope = "job-seeker",
    inline = false
  ) {
    return `${API_URL}/${scope}/conversations/${encodeURIComponent(
      conversationId
    )}/messages/${encodeURIComponent(messageId)}/attachment${
      inline ? "?inline=true" : ""
    }`;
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

  blockParticipant(
    conversationId: string,
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<Conversation>(
      `/${scope}/conversations/${encodeURIComponent(conversationId)}/block`,
      { method: "POST" }
    );
  },

  unblockParticipant(
    conversationId: string,
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<Conversation>(
      `/${scope}/conversations/${encodeURIComponent(conversationId)}/block`,
      { method: "DELETE" }
    );
  },

  reportParticipant(
    conversationId: string,
    payload: { reason: UserReportReason; description?: string },
    scope: MessageScope = "job-seeker"
  ) {
    return apiRequest<{
      id: string;
      reason: UserReportReason;
      status: string;
      createdAt: string;
    }>(
      `/${scope}/conversations/${encodeURIComponent(conversationId)}/report`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },
};