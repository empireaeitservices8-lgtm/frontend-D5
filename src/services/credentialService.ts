
import { API_URL, apiRequest } from "@/lib/api";

import type {
  Credential,
  CredentialPayload,
  CredentialType,
  VerificationStatus,
} from "@/types/credential";

export interface CredentialFilters {
  search?: string;
  type?: CredentialType;
  status?: VerificationStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedCredentials {
  credentials: Credential[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface VerificationSummary {
  totalCredentials: number;
  pendingCredentials: number;
  underReviewCredentials: number;
  verifiedCredentials: number;
  rejectedCredentials: number;
  expiredCredentials: number;
}

function createFormData(
  payload: CredentialPayload
) {
  const formData = new FormData();

  formData.append("type", payload.type);
  formData.append("title", payload.title);

  formData.append(
    "issuingAuthority",
    payload.issuingAuthority
  );

  formData.append(
    "registrationNumber",
    payload.registrationNumber
  );

  formData.append(
    "issueDate",
    payload.issueDate
  );

  formData.append(
    "expiryDate",
    payload.expiryDate
  );

  formData.append(
    "document",
    payload.file
  );

  return formData;
}

export const credentialService = {
  // Get all credentials

  getCredentials(
    filters: CredentialFilters = {}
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

    return apiRequest<PaginatedCredentials>(
      `/job-seeker/credentials${
        query ? `?${query}` : ""
      }`
    );
  },

  // Get credential details

  getCredentialDetails(
    credentialId: string
  ) {
    return apiRequest<Credential>(
      `/job-seeker/credentials/${encodeURIComponent(
        credentialId
      )}`
    );
  },

  // Get verification summary

  getVerificationSummary() {
    return apiRequest<VerificationSummary>(
      "/job-seeker/credentials/summary"
    );
  },

  // Submit credential

  submitCredential(
    payload: CredentialPayload
  ) {
    return apiRequest<Credential>(
      "/job-seeker/credentials",
      {
        method: "POST",
        body: createFormData(payload),
      }
    );
  },

  // Resubmit credential

  resubmitCredential(
    credentialId: string,
    payload: CredentialPayload
  ) {
    return apiRequest<Credential>(
      `/job-seeker/credentials/${encodeURIComponent(
        credentialId
      )}/resubmit`,
      {
        method: "PATCH",
        body: createFormData(payload),
      }
    );
  },

  // Delete credential

  deleteCredential(
    credentialId: string
  ) {
    return apiRequest<null>(
      `/job-seeker/credentials/${encodeURIComponent(
        credentialId
      )}`,
      {
        method: "DELETE",
      }
    );
  },

  // Download credential document

  async downloadCredential(
    credentialId: string
  ) {
    const response = await fetch(
      `${API_URL}/job-seeker/credentials/${encodeURIComponent(
        credentialId
      )}/download`,
      {
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(
        "Unable to download credential."
      );
    }

    return response.blob();
  },
};
