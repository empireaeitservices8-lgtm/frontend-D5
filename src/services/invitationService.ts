
import { apiRequest } from "@/lib/api";

import type {
  JobInvitation,
  InvitationStatus,
  InvitationResponsePayload,
} from "@/types/invitation";

interface InvitationFilters {
  search?: string;
  status?: InvitationStatus;
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
}

interface PaginatedInvitations {
  invitations: JobInvitation[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unreadCount: number;
}

export const invitationService = {
  // Get all received invitations.

  getInvitations(filters: InvitationFilters = {}) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    });

    const query = params.toString();

    return apiRequest<PaginatedInvitations>(
      `/job-seeker/invitations${query ? `?${query}` : ""}`
    );
  },

  // Get invitation details.

  getInvitationDetails(invitationId: string) {
    return apiRequest<JobInvitation>(
      `/job-seeker/invitations/${encodeURIComponent(invitationId)}`
    );
  },

  // Accept or decline an invitation.

  respondToInvitation(
    invitationId: string,
    payload: InvitationResponsePayload
  ) {
    return apiRequest<JobInvitation>(
      `/job-seeker/invitations/${encodeURIComponent(invitationId)}/respond`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  // Mark an invitation as read.

  markAsRead(invitationId: string) {
    return apiRequest<JobInvitation>(
      `/job-seeker/invitations/${encodeURIComponent(invitationId)}/read`,
      {
        method: "PATCH",
      }
    );
  },

  // Mark all invitations as read.

  markAllAsRead() {
    return apiRequest<{ updatedCount: number }>(
      "/job-seeker/invitations/read-all",
      {
        method: "PATCH",
      }
    );
  },
};
