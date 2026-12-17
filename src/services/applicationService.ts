import { API_URL, apiRequest } from "@/lib/api";

export interface ApplicationStatusHistoryItem {
  id: string;
  status: string;
  note: string;
  createdAt: string;
}

export interface ApplicationInterviewItem {
  id: string;
  mode: "ONLINE" | "IN_PERSON";
  scheduledAt: string;
  durationMinutes: number;
  location: string;
  meetingLink: string;
  instructions: string;
  status: "SCHEDULED" | "RESCHEDULED" | "COMPLETED" | "CANCELLED";
  cancelReason?: string;
}

export interface JobSeekerApplicationItem {
  id: string;
  jobId: string;
  jobTitle: string;
  specialty: string;
  jobType: string;
  workMode: string;
  jobStatus: string;
  employerId: string;
  employerName: string;
  employerLogo: string;
  isEmployerVerified: boolean;
  location: string;
  coverLetter: string;
  resumeId?: string;
  resumeName?: string;
  resumeFileName?: string;
  resumeFileSize?: number;
  resumeDownloadUrl?: string;
  status:
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "SHORTLISTED"
    | "INTERVIEW_SCHEDULED"
    | "SELECTED"
    | "REJECTED"
    | "WITHDRAWN";
  appliedAt: string;
  updatedAt: string;
  statusHistory: ApplicationStatusHistoryItem[];
  interviews: ApplicationInterviewItem[];
}

export interface PaginatedApplicationsResponse {
  items: JobSeekerApplicationItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  statistics: Record<string, number>;
}

export const applicationService = {
  async applyForJob(payload: {
    jobId: string;
    coverLetter?: string;
    resumeId?: string;
  }) {
    const res = await apiRequest<JobSeekerApplicationItem>(
      "/job-seeker/applications",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  async listApplications(
    params: {
      search?: string;
      status?: string;
      sort?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") query.set(k, String(v));
    });
    const qs = query.toString();
    const res = await apiRequest<PaginatedApplicationsResponse>(
      `/job-seeker/applications${qs ? `?${qs}` : ""}`
    );
    return res.data;
  },

  async getAppliedJobIds(): Promise<string[]> {
    const res = await apiRequest<{ appliedJobIds: string[] }>(
      "/job-seeker/applications/job-ids"
    );
    return res.data.appliedJobIds;
  },

  async getApplicationById(id: string) {
    const res = await apiRequest<JobSeekerApplicationItem>(
      `/job-seeker/applications/${encodeURIComponent(id)}`
    );
    return res.data;
  },

  async withdrawApplication(id: string) {
    const res = await apiRequest<JobSeekerApplicationItem>(
      `/job-seeker/applications/${encodeURIComponent(id)}/withdraw`,
      { method: "PATCH" }
    );
    return res.data;
  },

  async downloadApplicationResume(id: string) {
    const response = await fetch(
      `${API_URL}/job-seeker/applications/${encodeURIComponent(id)}/resume`,
      { credentials: "include", cache: "no-store" }
    );
    if (!response.ok) throw new Error("Unable to download resume");
    return response.blob();
  },
};

