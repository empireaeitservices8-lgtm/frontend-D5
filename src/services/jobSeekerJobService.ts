
import { apiRequest } from "@/lib/api";

import type {
  JobSeekerJobFilters,
  JobSeekerJobDetails,
  PaginatedJobSeekerJobs,
} from "@/types/jobSeekerJob";

// ==========================================
// BUILD QUERY PARAMETERS
// ==========================================

export const buildJobQuery = (
  filters: JobSeekerJobFilters = {}
): string => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(
    ([key, value]) => {
      if (
        value === undefined ||
        value === null ||
        value === "" ||
        value === false
      ) {
        return;
      }

      params.set(
        key,
        String(value)
      );
    }
  );

  return params.toString();
};

// ==========================================
// JOB SEARCH API METHODS
// ==========================================

export const jobSearchApi = {
  // ========================================
  // GET AVAILABLE JOBS
  // ========================================

  async getJobs(
    filters: JobSeekerJobFilters = {},
    signal?: AbortSignal
  ): Promise<PaginatedJobSeekerJobs> {
    const query = buildJobQuery(filters);

    const endpoint = query
      ? `/job-seeker/jobs?${query}`
      : "/job-seeker/jobs";

    const response =
      await apiRequest<PaginatedJobSeekerJobs>(
        endpoint,
        {
          method: "GET",
          signal,
        }
      );

    return response.data;
  },

  // ========================================
  // GET JOB DETAILS
  // ========================================

  async getJobById(
    jobId: string,
    signal?: AbortSignal
  ): Promise<JobSeekerJobDetails> {
    const response =
      await apiRequest<JobSeekerJobDetails>(
        `/job-seeker/jobs/${encodeURIComponent(jobId)}`,
        {
          method: "GET",
          signal,
        }
      );

    return response.data;
  },
};
