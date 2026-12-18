
import { apiRequest } from "@/lib/api";

import type {
  NetworkProfessional,
  ConnectionRequest,
  NetworkSummary,
  SendConnectionPayload,
  RespondConnectionPayload,
  NetworkSuggestion,
  NetworkFeedScope,
  NetworkFeedResponse,
  NetworkPostDto,
  NetworkCommentDto,
  NetworkGroupDto,
  NetworkGroupDetailsDto,
  NetworkReportTargetType,
  NetworkReportReason,
} from "@/types/network";

interface NetworkFilters {
  search?: string;
  specialty?: string;
  location?: string;
  verifiedOnly?: boolean;
  page?: number;
  limit?: number;
}

interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function createQuery(
  filters: NetworkFilters
) {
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

export const networkService = {
  // Discover professionals

  getProfessionals(
    filters: NetworkFilters = {}
  ) {
    return apiRequest<
      PaginatedResult<NetworkProfessional>
    >(
      `/job-seeker/network/professionals${createQuery(filters)}`
    );
  },

  // Network statistics

  getSummary() {
    return apiRequest<NetworkSummary>(
      "/job-seeker/network/summary"
    );
  },

  // Get existing connections

  getConnections(
    filters: NetworkFilters = {}
  ) {
    return apiRequest<
      PaginatedResult<NetworkProfessional>
    >(
      `/job-seeker/network/connections${createQuery(filters)}`
    );
  },

  // Received requests

  getReceivedRequests() {
    return apiRequest<ConnectionRequest[]>(
      "/job-seeker/network/requests/received"
    );
  },

  // Sent requests

  getSentRequests() {
    return apiRequest<ConnectionRequest[]>(
      "/job-seeker/network/requests/sent"
    );
  },

  // Send connection request

  sendRequest(
    payload: SendConnectionPayload
  ) {
    return apiRequest<ConnectionRequest>(
      "/job-seeker/network/requests",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  // Accept or decline request

  respondToRequest(
    requestId: string,
    payload: RespondConnectionPayload
  ) {
    return apiRequest<ConnectionRequest>(
      `/job-seeker/network/requests/${encodeURIComponent(requestId)}/respond`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  // Cancel sent request

  cancelRequest(requestId: string) {
    return apiRequest<ConnectionRequest>(
      `/job-seeker/network/requests/${encodeURIComponent(requestId)}/cancel`,
      {
        method: "PATCH",
      }
    );
  },

  // Remove connection

  removeConnection(connectionId: string) {
    return apiRequest<null>(
      `/job-seeker/network/connections/${encodeURIComponent(connectionId)}`,
      {
        method: "DELETE",
      }
    );
  },

  // Suggested professional connections

  getSuggestions(limit = 8) {
    return apiRequest<NetworkSuggestion[]>(
      `/job-seeker/network/suggestions?limit=${encodeURIComponent(String(limit))}`
    );
  },

  // Professional feed

  getFeed(params: { scope?: NetworkFeedScope; groupId?: string; page?: number; limit?: number } = {}) {
    const query = new URLSearchParams();
    if (params.scope) query.set("scope", params.scope);
    if (params.groupId) query.set("groupId", params.groupId);
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    const qs = query.toString();
    return apiRequest<NetworkFeedResponse>(`/job-seeker/network/feed${qs ? `?${qs}` : ""}`);
  },

  createPost(payload: { content: string; groupId?: string; image?: File | null }) {
    if (payload.image) {
      const formData = new FormData();
      formData.append("content", payload.content);
      if (payload.groupId) formData.append("groupId", payload.groupId);
      formData.append("image", payload.image);
      return apiRequest<NetworkPostDto>("/job-seeker/network/posts", {
        method: "POST",
        body: formData,
      });
    }
    return apiRequest<NetworkPostDto>("/job-seeker/network/posts", {
      method: "POST",
      body: JSON.stringify({
        content: payload.content,
        ...(payload.groupId ? { groupId: payload.groupId } : {}),
      }),
    });
  },

  updatePost(postId: string, content: string) {
    return apiRequest<NetworkPostDto>(`/job-seeker/network/posts/${encodeURIComponent(postId)}`, {
      method: "PATCH",
      body: JSON.stringify({ content }),
    });
  },

  deletePost(postId: string) {
    return apiRequest<null>(`/job-seeker/network/posts/${encodeURIComponent(postId)}`, {
      method: "DELETE",
    });
  },

  toggleLike(postId: string) {
    return apiRequest<{ liked: boolean; likeCount: number }>(
      `/job-seeker/network/posts/${encodeURIComponent(postId)}/like`,
      { method: "POST" }
    );
  },

  getComments(postId: string) {
    return apiRequest<NetworkCommentDto[]>(
      `/job-seeker/network/posts/${encodeURIComponent(postId)}/comments`
    );
  },

  createComment(postId: string, content: string) {
    return apiRequest<NetworkCommentDto>(
      `/job-seeker/network/posts/${encodeURIComponent(postId)}/comments`,
      {
        method: "POST",
        body: JSON.stringify({ content }),
      }
    );
  },

  updateComment(commentId: string, content: string) {
    return apiRequest<NetworkCommentDto>(
      `/job-seeker/network/comments/${encodeURIComponent(commentId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ content }),
      }
    );
  },

  deleteComment(commentId: string) {
    return apiRequest<null>(`/job-seeker/network/comments/${encodeURIComponent(commentId)}`, {
      method: "DELETE",
    });
  },

  sharePost(postId: string, payload: { content?: string; groupId?: string } = {}) {
    return apiRequest<NetworkPostDto>(
      `/job-seeker/network/posts/${encodeURIComponent(postId)}/share`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  reportContent(payload: {
    targetType: NetworkReportTargetType;
    targetId: string;
    reason: NetworkReportReason;
    description?: string;
  }) {
    return apiRequest<{ id: string }>("/job-seeker/network/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  // Specialty groups

  getGroups(params: { search?: string; specialty?: string } = {}) {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.specialty?.trim()) query.set("specialty", params.specialty.trim());
    const qs = query.toString();
    return apiRequest<NetworkGroupDto[]>(`/job-seeker/network/groups${qs ? `?${qs}` : ""}`);
  },

  getGroupDetails(groupId: string) {
    return apiRequest<NetworkGroupDetailsDto>(
      `/job-seeker/network/groups/${encodeURIComponent(groupId)}`
    );
  },

  joinGroup(groupId: string) {
    return apiRequest<{ groupId: string; joined: boolean }>(
      `/job-seeker/network/groups/${encodeURIComponent(groupId)}/join`,
      { method: "POST" }
    );
  },

  leaveGroup(groupId: string) {
    return apiRequest<{ groupId: string; joined: boolean }>(
      `/job-seeker/network/groups/${encodeURIComponent(groupId)}/leave`,
      { method: "DELETE" }
    );
  },
};
