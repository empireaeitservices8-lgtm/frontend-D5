import { apiRequest } from "@/lib/api";
import type { JobSeekerJob } from "@/types/jobSeekerJob";

export interface SavedJobEntry {
  id: string;
  jobId: string;
  savedAt: string;
  isApplied: boolean;
  canApply: boolean;
  job: JobSeekerJob & { status: string; canApply: boolean };
}

export interface PaginatedSavedJobsResponse {
  items: SavedJobEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: {
    totalSaved: number;
    alreadyApplied: number;
    notApplied: number;
  };
}

export const savedJobService = {
  async listSavedJobs(
    params: {
      search?: string;
      specialty?: string;
      jobType?: string;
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
    const res = await apiRequest<PaginatedSavedJobsResponse>(
      `/job-seeker/saved-jobs${qs ? `?${qs}` : ""}`
    );
    return res.data;
  },

  async getSavedJobIds(): Promise<string[]> {
    const res = await apiRequest<{ savedIds: string[] }>(
      "/job-seeker/saved-jobs/ids"
    );
    return res.data.savedIds;
  },

  async saveJob(jobId: string) {
    const res = await apiRequest<{ id: string; jobId: string; savedAt: string }>(
      `/job-seeker/saved-jobs/${encodeURIComponent(jobId)}`,
      { method: "POST" }
    );
    return res.data;
  },

  async removeSavedJob(jobId: string) {
    await apiRequest<null>(
      `/job-seeker/saved-jobs/${encodeURIComponent(jobId)}`,
      { method: "DELETE" }
    );
  },
};

