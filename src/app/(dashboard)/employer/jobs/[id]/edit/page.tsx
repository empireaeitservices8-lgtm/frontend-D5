"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import EmployerJobForm from "@/components/dashboard/employer/EmployerJobForm";
import {
  employerService,
  type EmployerJobDto,
} from "@/services/employerService";

export default function EmployerEditJobPage() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;
  const [job, setJob] = useState<EmployerJobDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    employerService
      .getJobById(jobId)
      .then((data) => {
        if (active) setJob(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load job details."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [jobId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading job details...
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <AlertCircle size={18} className="mr-2 inline" />
        {error || "Job not found."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Edit Job Posting
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update job specifications, salary range, and role requirements.
        </p>
      </div>
      <EmployerJobForm initialJob={job} />
    </div>
  );
}

