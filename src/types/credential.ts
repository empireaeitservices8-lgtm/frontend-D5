
export type CredentialType =
  | "EDUCATIONAL_QUALIFICATION"
  | "MEDICAL_COUNCIL_REGISTRATION"
  | "NURSING_COUNCIL_REGISTRATION"
  | "PROFESSIONAL_LICENSE"
  | "EXPERIENCE_CERTIFICATE"
  | "TRAINING_CERTIFICATE"
  | "OTHER";

export type VerificationStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED";

export interface Credential {
  id: string;
  type: CredentialType;
  title: string;
  issuingAuthority: string;
  registrationNumber: string;
  issueDate: string;
  expiryDate: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl: string;
  fileAvailable?: boolean;
  availabilityStatus?: "AVAILABLE" | "MISSING" | "TEMPORARY_ERROR";
  status: VerificationStatus;
  rejectionReason?: string;
  submittedAt: string;
  updatedAt: string;
  verifiedAt?: string;
}

export interface CredentialPayload {
  type: CredentialType;
  title: string;
  issuingAuthority: string;
  registrationNumber: string;
  issueDate: string;
  expiryDate: string;
  file: File;
}

export const credentialTypes: Record<
  CredentialType,
  string
> = {
  EDUCATIONAL_QUALIFICATION:
    "Educational Qualification",
  MEDICAL_COUNCIL_REGISTRATION:
    "Medical Council Registration",
  NURSING_COUNCIL_REGISTRATION:
    "Nursing Council Registration",
  PROFESSIONAL_LICENSE:
    "Professional Licence",
  EXPERIENCE_CERTIFICATE:
    "Experience Certificate",
  TRAINING_CERTIFICATE:
    "Training / Course Certificate",
  OTHER:
    "Other Credential",
};

export const verificationStatuses: Record<
  VerificationStatus,
  {
    label: string;
    className: string;
  }
> = {
  PENDING: {
    label: "Pending Verification",
    className: "bg-amber-50 text-amber-700",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    className: "bg-blue-50 text-blue-700",
  },
  VERIFIED: {
    label: "Verified",
    className: "bg-emerald-50 text-emerald-700",
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-50 text-red-700",
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-slate-100 text-slate-600",
  },
};

export const MAX_CREDENTIALS = 20;

export const MAX_CREDENTIAL_FILE_SIZE =
  5 * 1024 * 1024;

export const ALLOWED_CREDENTIAL_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

export function getCredentialStatus(
  credential: Credential,
  today: string
): VerificationStatus {
  if (
    credential.status === "VERIFIED" &&
    credential.expiryDate &&
    credential.expiryDate < today
  ) {
    return "EXPIRED";
  }

  return credential.status;
}
