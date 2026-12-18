
import { apiDownloadBlob, apiRequest } from "@/lib/api";

import type {
  Resume,
  UpdateResumePayload,
} from "@/types/resume";

export const resumeService = {
  // Get all resumes

  getResumes() {
    return apiRequest<Resume[]>("/job-seeker/resumes");
  },

  // Get resume details

  getResumeDetails(resumeId: string) {
    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}`
    );
  },

  // Upload resume

  uploadResume(file: File, name: string) {
    const formData = new FormData();

    formData.append("resume", file);
    formData.append("name", name);

    return apiRequest<Resume>(
      "/job-seeker/resumes",
      {
        method: "POST",
        body: formData,
      }
    );
  },

  // Update resume information

  updateResume(
    resumeId: string,
    payload: UpdateResumePayload
  ) {
    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  // Set default resume

  setDefaultResume(resumeId: string) {
    return apiRequest<Resume>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}/default`,
      {
        method: "PATCH",
      }
    );
  },

  // Delete resume

  deleteResume(resumeId: string) {
    return apiRequest<null>(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}`,
      {
        method: "DELETE",
      }
    );
  },

  // Download resume

  async downloadResume(resumeId: string) {
    return apiDownloadBlob(
      `/job-seeker/resumes/${encodeURIComponent(resumeId)}/download`,
      "Unable to download resume."
    );
  },
};
