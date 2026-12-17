"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import JobDetails from "@/components/public/jobs/JobDetails";
import { publicService } from "@/services/publicService";
import type { DetailedJob } from "@/types/jobDetails";

export default function PublicJobDetailsPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<DetailedJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicService
      .getJobById(params.id)
      .then((raw) => {
        const d = (raw.details as Record<string, unknown>) || {};
        setJob({
          id: String(raw.id),
          title: String(raw.title),
          employerName: String(raw.employerName || ""),
          employerLogo: raw.employerLogo ? String(raw.employerLogo) : undefined,
          isVerified: Boolean(raw.isVerified),
          location: String(raw.location || ""),
          specialty: String(raw.specialty || ""),
          jobType: (raw.jobType as DetailedJob["jobType"]) || "FULL_TIME",
          workMode: (raw.workMode as DetailedJob["workMode"]) || "ON_SITE",
          experience: String(raw.experience || "Open"),
          salaryMin: Number(raw.salaryMin || 0),
          salaryMax: Number(raw.salaryMax || 0),
          currency: String(raw.currency || "INR"),
          postedAt: String(raw.postedAt || new Date().toISOString()),
          isFeatured: Boolean(raw.isFeatured),
          details: {
            description: String(d.description || raw.description || ""),
            responsibilities: Array.isArray(d.responsibilities)
              ? (d.responsibilities as string[])
              : [],
            qualifications: Array.isArray(d.qualifications)
              ? (d.qualifications as string[])
              : [],
            certifications: Array.isArray(d.certifications)
              ? (d.certifications as string[])
              : [],
            skills: Array.isArray(d.skills) ? (d.skills as string[]) : [],
            benefits: Array.isArray(d.benefits)
              ? (d.benefits as string[])
              : [],
            department: String(d.department || raw.specialty || ""),
            vacancies: Number(d.vacancies || raw.vacancies || 1),
            applicationDeadline: String(d.applicationDeadline || ""),
            employerDescription: String(d.employerDescription || ""),
          },
        });
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Job not found.")
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading job details...
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-dark">Job Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          href="/jobs"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          Browse All Jobs
        </Link>
      </div>
    );
  }

  return <JobDetails job={job} />;
}
