
import { apiRequest } from "@/lib/api";

import type {
  NetworkProfessional,
  ConnectionRequest,
  NetworkSummary,
  SendConnectionPayload,
  RespondConnectionPayload,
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
};
