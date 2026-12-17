"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { profileService } from "@/services/profileService";

import {
  emptyProfile,
  type JobSeekerProfile,
  type UpdateProfilePayload,
} from "@/types/profile";

export const useJobSeekerProfile = () => {
  const [profile, setProfile] =
    useState<JobSeekerProfile>(emptyProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [hasLoaded, setHasLoaded] = useState(false);

  const mutationInProgress = useRef(false);

  // ==========================================
  // FETCH PROFILE
  // ==========================================

  const fetchProfile = useCallback(async () => {
    if (mutationInProgress.current) return;

    try {
      setLoading(true);
      setError("");

      const data = await profileService.getProfile();

      setProfile(data);
      setHasLoaded(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch profile"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitialProfile = async () => {
      if (mutationInProgress.current) return;

      try {
        const data = await profileService.getProfile();

        if (!active) return;

        setProfile(data);
        setHasLoaded(true);
        setError("");
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch profile"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadInitialProfile();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // UPDATE LOCAL PROFILE
  // ==========================================

  const updateField = useCallback(
    <K extends keyof JobSeekerProfile>(
      field: K,
      value: JobSeekerProfile[K]
    ) => {
      setProfile((previous) => ({
        ...previous,
        [field]: value,
      }));

      setSuccess("");
    },
    []
  );

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const saveProfile = useCallback(
    async (
      payload: UpdateProfilePayload
    ): Promise<boolean> => {
      if (
        mutationInProgress.current ||
        !hasLoaded ||
        loading
      ) {
        return false;
      }

      mutationInProgress.current = true;

      try {
        setSaving(true);
        setError("");
        setSuccess("");

        const updatedProfile =
          await profileService.updateProfile(payload);

        setProfile(updatedProfile);

        setSuccess(
          "Profile updated successfully"
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update profile"
        );

        return false;
      } finally {
        setSaving(false);
        mutationInProgress.current = false;
      }
    },
    [hasLoaded, loading]
  );

  // ==========================================
  // UPLOAD PROFILE IMAGE
  // ==========================================

  const uploadImage = useCallback(
    async (file: File): Promise<boolean> => {
      if (
        mutationInProgress.current ||
        !hasLoaded ||
        loading
      ) {
        return false;
      }

      mutationInProgress.current = true;

      try {
        setUploading(true);
        setError("");
        setSuccess("");

        const updatedProfile =
          await profileService.uploadProfileImage(file);

        // Preserve unsaved profile form changes.

        setProfile((previous) => ({
          ...previous,
          profileImage: updatedProfile.profileImage,
          profileCompletion:
            updatedProfile.profileCompletion,
        }));

        setSuccess(
          "Profile image uploaded successfully"
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to upload profile image"
        );

        return false;
      } finally {
        setUploading(false);
        mutationInProgress.current = false;
      }
    },
    [hasLoaded, loading]
  );

  // ==========================================
  // CLEAR MESSAGES
  // ==========================================

  const clearMessages = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  return {
    profile,
    setProfile,

    loading,
    saving,
    uploading,
    hasLoaded,

    error,
    success,

    fetchProfile,
    updateField,
    saveProfile,
    uploadImage,
    clearMessages,
  };
};

export default useJobSeekerProfile;