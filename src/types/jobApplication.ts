
export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "SELECTED"
  | "REJECTED"
  | "WITHDRAWN";

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  employerId?: string;
  employerName: string;
  location: string;
  coverLetter: string;
  resumeId?: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface ApplyJobPayload {
  jobId: string;
  coverLetter: string;
  resumeId?: string;
}

export interface SavedJob {
  id: string;
  jobId: string;
  savedAt: string;
}
