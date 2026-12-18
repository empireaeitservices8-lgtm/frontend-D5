
export type InvitationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DECLINED"
  | "EXPIRED"
  | "CANCELLED";

export interface JobInvitation {
  id: string;
  jobId: string;
  jobTitle: string;

  employerId: string;
  employerName: string;
  employerLogo?: string;
  isVerified: boolean;

  location: string;
  specialty: string;
  jobType: string;
  experience: string;

  salaryMin: number;
  salaryMax: number;
  currency: string;

  recruiterName: string;
  recruiterDesignation: string;

  message: string;
  requirements: string[];

  status: InvitationStatus;

  receivedAt: string;
  expiresAt: string;
  respondedAt?: string;

  isRead: boolean;
  hasApplied?: boolean;
}

export interface InvitationResponsePayload {
  status: "ACCEPTED" | "DECLINED";
  responseMessage?: string;
}

export const invitationStatusConfig: Record<
  InvitationStatus,
  {
    label: string;
    className: string;
  }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700",
  },

  ACCEPTED: {
    label: "Accepted",
    className: "bg-emerald-50 text-emerald-700",
  },

  DECLINED: {
    label: "Declined",
    className: "bg-red-50 text-red-700",
  },

  EXPIRED: {
    label: "Expired",
    className: "bg-slate-100 text-slate-500",
  },

  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600",
  },
};

export function getInvitationStatus(
  invitation: JobInvitation,
  now: number
): InvitationStatus {
  if (
    invitation.status === "PENDING" &&
    new Date(invitation.expiresAt).getTime() <= now
  ) {
    return "EXPIRED";
  }

  return invitation.status;
}
