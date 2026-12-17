
"use client";

import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  jobSearchApi,
} from "@/services/jobSeekerJobService";

import {
  defaultJobFilters,
} from "@/types/jobSeekerJob";

import type {
  JobSeekerJobFilters,
  PaginatedJobSeekerJobs,
} from "@/types/jobSeekerJob";

// ==========================================
// EMPTY JOB RESPONSE
// ==========================================

const emptyResult: PaginatedJobSeekerJobs = {
  jobs: [],
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

// ==========================================
// JOB SEARCH HOOK
// ==========================================

export function useJobSeekerJobs(
  initialFilters: JobSeekerJobFilters = {}
) {
  const [filters, setFilters] =
    useState<JobSeekerJobFilters>(() => ({
      ...defaultJobFilters,
      ...initialFilters,
    }));

  const [result, setResult] =
    useState<PaginatedJobSeekerJobs>(
      emptyResult
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const requestId = useRef(0);

  // ========================================
  // FETCH JOBS
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    const currentRequest =
      ++requestId.current;

    const timeout = setTimeout(
      async () => {
        try {
          setLoading(true);
          setError(null);

          const response =
            await jobSearchApi.getJobs(
              filters,
              controller.signal
            );

          if (
            controller.signal.aborted ||
            currentRequest !== requestId.current
          ) {
            return;
          }

          setResult(response);
        } catch (err) {
          if (
            controller.signal.aborted ||
            currentRequest !== requestId.current
          ) {
            return;
          }

          setError(
            err instanceof Error
              ? err.message
              : "Unable to fetch available jobs"
          );
        } finally {
          if (
            !controller.signal.aborted &&
            currentRequest === requestId.current
          ) {
            setLoading(false);
          }
        }
      },
      350
    );

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [filters, refreshKey]);

  // ========================================
  // UPDATE SINGLE FILTER
  // ========================================

  const updateFilter = useCallback(
    <K extends keyof JobSeekerJobFilters>(
      key: K,
      value: JobSeekerJobFilters[K]
    ) => {
      setFilters((previous) => ({
        ...previous,
        [key]: value,

        page:
          key === "page"
            ? (value as number)
            : 1,
      }));
    },
    []
  );

  // ========================================
  // UPDATE MULTIPLE FILTERS
  // ========================================

  const updateFilters = useCallback(
    (values: Partial<JobSeekerJobFilters>) => {
      setFilters((previous) => ({
        ...previous,
        ...values,
        page: 1,
      }));
    },
    []
  );

  // ========================================
  // RESET FILTERS
  // ========================================

  const resetFilters = useCallback(
    () => {
      setFilters({
        ...defaultJobFilters,
      });
    },
    []
  );

  // ========================================
  // CHANGE PAGE
  // ========================================

  const goToPage = useCallback(
    (page: number) => {
      if (
        !Number.isInteger(page) ||
        page < 1
      ) {
        return;
      }

      setFilters((previous) => ({
        ...previous,
        page,
      }));
    },
    []
  );

  // ========================================
  // REFRESH
  // ========================================

  const refresh = useCallback(
    () => {
      setRefreshKey(
        (previous) => previous + 1
      );
    },
    []
  );

  return {
    jobs: result.jobs,

    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,

    hasNextPage: result.hasNextPage,
    hasPreviousPage: result.hasPreviousPage,

    filters,
    loading,
    error,

    updateFilter,
    updateFilters,
    resetFilters,
    goToPage,
    refresh,
  };
}
