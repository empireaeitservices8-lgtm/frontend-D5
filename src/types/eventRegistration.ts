export type EventRegistrationStatus =
  | "REGISTERED"
  | "PAYMENT_PENDING"
  | "COMPLETED"
  | "CANCELLED";

export type CertificateStatus =
  | "NOT_APPLICABLE"
  | "PENDING"
  | "AVAILABLE";

export interface EventRegistration {
  id: string;
  eventId: string;
  status: EventRegistrationStatus;
  registeredAt: string;
  updatedAt: string;
  completedAt?: string;
  certificateStatus: CertificateStatus;
  certificateUrl?: string;
  amount: number;
  currency: string;
}

export interface RegisterEventPayload {
  eventId: string;
}

export interface EventRegistrationSummary {
  totalRegistrations: number;
  upcomingEvents: number;
  completedEvents: number;
  availableCertificates: number;
}

export type EventDashboardTab =
  | "DISCOVER"
  | "REGISTERED"
  | "COMPLETED"
  | "CERTIFICATES";

export const registrationStatusConfig: Record<
  EventRegistrationStatus,
  {
    label: string;
    className: string;
  }
> = {
  REGISTERED: {
    label: "Registered",
    className: "bg-emerald-50 text-emerald-700",
  },
  PAYMENT_PENDING: {
    label: "Payment Pending",
    className: "bg-amber-50 text-amber-700",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-blue-50 text-blue-700",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700",
  },
};