
import type { ApplicationStatus } from "@/types/jobApplication";

export const applicationStatuses: Record<
  ApplicationStatus,
  {
    label: string;
    className: string;
    description: string;
  }
> = {
  SUBMITTED: {
    label: "Submitted",
    className: "bg-blue-50 text-blue-700",
    description: "Your application has been submitted.",
  },

  UNDER_REVIEW: {
    label: "Under Review",
    className: "bg-amber-50 text-amber-700",
    description: "The employer is reviewing your application.",
  },

  SHORTLISTED: {
    label: "Shortlisted",
    className: "bg-purple-50 text-purple-700",
    description: "You have been shortlisted for further evaluation.",
  },

  INTERVIEW_SCHEDULED: {
    label: "Interview Scheduled",
    className: "bg-indigo-50 text-indigo-700",
    description: "The employer has scheduled an interview.",
  },

  SELECTED: {
    label: "Selected",
    className: "bg-emerald-50 text-emerald-700",
    description: "You have been selected for this position.",
  },

  REJECTED: {
    label: "Rejected",
    className: "bg-red-50 text-red-700",
    description: "Your application was not selected.",
  },

  WITHDRAWN: {
    label: "Withdrawn",
    className: "bg-slate-100 text-slate-600",
    description: "You have withdrawn this application.",
  },
};

export const recruitmentStages: ApplicationStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "SELECTED",
];

export function canWithdrawApplication(
  status: ApplicationStatus
) {
  return ![
    "SELECTED",
    "REJECTED",
    "WITHDRAWN",
  ].includes(status);
}
