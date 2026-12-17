import { apiRequest } from "@/lib/api";

import type {
  JobSeekerProfile,
  UpdateProfilePayload,
} from "@/types/profile";

const PROFILE_ENDPOINT = "/job-seeker/profile";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const profileService = {
  // ==========================================
  // GET PROFILE
  // ==========================================

  async getProfile(): Promise<JobSeekerProfile> {
    const response =
      await apiRequest<JobSeekerProfile>(
        PROFILE_ENDPOINT,
        {
          method: "GET",
        }
      );

    return response.data;
  },

  // ==========================================
  // UPDATE PROFILE
  // ==========================================

  async updateProfile(
    payload: UpdateProfilePayload
  ): Promise<JobSeekerProfile> {
    const response =
      await apiRequest<JobSeekerProfile>(
        PROFILE_ENDPOINT,
        {
          method: "PUT",
          body: JSON.stringify(payload),
        }
      );

    return response.data;
  },

  // ==========================================
  // UPLOAD PROFILE IMAGE
  // ==========================================

  async uploadProfileImage(
    file: File
  ): Promise<JobSeekerProfile> {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(
        "Only JPG, PNG and WEBP images are allowed"
      );
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error(
        "Profile image must not exceed 5 MB"
      );
    }

    const formData = new FormData();

    formData.append("image", file);

    const response =
      await apiRequest<JobSeekerProfile>(
        `${PROFILE_ENDPOINT}/image`,
        {
          method: "POST",
          body: formData,
        }
      );

    return response.data;
  },
};