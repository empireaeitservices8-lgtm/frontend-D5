
"use client";

import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  jobSearchApi,
} from "@/services/jobSeekerJobService";

import type {
  JobSeekerJobDetails,
} from "@/types/jobSeekerJob";

export function useJobSeekerJobDetails(
  jobId: string
) {
  const [job, setJob] =
    useState<JobSeekerJobDetails | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    const fetchJob = async () => {
      if (!jobId) {
        setJob(null);
        setLoading(false);
        setError("Job ID is required");
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setJob(null);

        const response =
          await jobSearchApi.getJobById(
            jobId,
            controller.signal
          );

        if (!controller.signal.aborted) {
          setJob(response);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to fetch job details"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchJob();

    return () => {
      controller.abort();
    };
  }, [jobId, refreshKey]);

  const refresh = useCallback(
    () => {
      setRefreshKey(
        (previous) => previous + 1
      );
    },
    []
  );

  return {
    job,
    loading,
    error,
    refresh,
  };
}
