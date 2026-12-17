
"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { featuredJobs } from "@/constants/featuredJobs";

import type {
  JobApplication,
  ApplyJobPayload,
} from "@/types/jobApplication";

interface DemoJobActivityContextType {
  applications: JobApplication[];
  savedIds: string[];
  applyForJob: (payload: ApplyJobPayload) => void;
  toggleSavedJob: (jobId: string) => void;
  withdrawApplication: (applicationId: string) => void;
}

const DemoJobActivityContext =
  createContext<DemoJobActivityContextType | null>(null);

export function DemoJobActivityProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [applications, setApplications] =
    useState<JobApplication[]>([]);

  const [savedIds, setSavedIds] =
    useState<string[]>([]);

  function applyForJob(payload: ApplyJobPayload) {
    const job = featuredJobs.find(
      (item) => item.id === payload.jobId
    );

    if (!job) {
      throw new Error("Job not found.");
    }

    if (
      applications.some(
        (item) => item.jobId === payload.jobId
      )
    ) {
      throw new Error(
        "You have already applied for this job."
      );
    }

    const now = new Date().toISOString();

    const application: JobApplication = {
      id: crypto.randomUUID(),
      jobId: job.id,
      jobTitle: job.title,
      employerName: job.employerName,
      location: job.location,
      coverLetter: payload.coverLetter,
      resumeId: payload.resumeId,
      status: "SUBMITTED",
      appliedAt: now,
      updatedAt: now,
    };

    setApplications((previous) =>
      previous.some((item) => item.jobId === job.id)
        ? previous
        : [application, ...previous]
    );
  }

  function toggleSavedJob(jobId: string) {
    setSavedIds((previous) =>
      previous.includes(jobId)
        ? previous.filter((id) => id !== jobId)
        : [...previous, jobId]
    );
  }

  function withdrawApplication(applicationId: string) {
    const application = applications.find(
      (item) => item.id === applicationId
    );

    if (!application) {
      throw new Error("Application not found.");
    }

    if (
      ["SELECTED", "REJECTED", "WITHDRAWN"].includes(
        application.status
      )
    ) {
      throw new Error(
        "This application cannot be withdrawn."
      );
    }

    const now = new Date().toISOString();

    setApplications((previous) =>
      previous.map((item) =>
        item.id === applicationId &&
        !["SELECTED", "REJECTED", "WITHDRAWN"].includes(
          item.status
        )
          ? {
              ...item,
              status: "WITHDRAWN",
              updatedAt: now,
            }
          : item
      )
    );
  }

  return (
    <DemoJobActivityContext.Provider
      value={{
        applications,
        savedIds,
        applyForJob,
        toggleSavedJob,
        withdrawApplication,
      }}
    >
      {children}
    </DemoJobActivityContext.Provider>
  );
}

export function useDemoJobActivity() {
  const context = useContext(DemoJobActivityContext);

  if (!context) {
    throw new Error(
      "useDemoJobActivity must be used inside DemoJobActivityProvider."
    );
  }

  return context;
}
