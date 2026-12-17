"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import EmployerDetails from "@/components/public/employers/EmployerDetails";
import EmployerJobs from "@/components/public/employers/EmployerJobs";
import { publicService } from "@/services/publicService";
import type { DetailedEmployer } from "@/types/employerDetails";
import type { Job } from "@/types/job";

export default function EmployerDetailsPage() {
  const params = useParams<{ id: string }>();
  const [employer, setEmployer] = useState<DetailedEmployer | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicService
      .getEmployerById(params.id)
      .then((raw) => {
        const d = (raw.details as Record<string, unknown>) || {};
        setEmployer({
          id: String(raw.id),
          name: String(raw.name),
          logo: raw.logo ? String(raw.logo) : undefined,
          initials: String(raw.initials || "D5"),
          location: String(raw.location || ""),
          organizationType: String(raw.organizationType || "Healthcare"),
          openJobs: Number(raw.openJobs || 0),
          isVerified: Boolean(raw.isVerified),
          brandColor: String(raw.brandColor || "bg-emerald-50 text-emerald-700"),
          details: {
            description: String(d.description || ""),
            establishedYear: d.establishedYear
              ? Number(d.establishedYear)
              : undefined,
            employeeCount: d.employeeCount
              ? String(d.employeeCount)
              : undefined,
            address: String(d.address || raw.location || ""),
            website: d.website ? String(d.website) : undefined,
            email: d.email ? String(d.email) : undefined,
            phone: d.phone ? String(d.phone) : undefined,
            coverImage: raw.coverImage ? String(raw.coverImage) : undefined,
            departments: [],
            specialties: [],
            benefits: [],
            workplaceCulture: "",
          },
        });
        setJobs(Array.isArray(raw.jobs) ? (raw.jobs as Job[]) : []);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Employer not found.")
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading employer profile...
      </div>
    );
  }

  if (error || !employer) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-dark">
          Employer Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          href="/employers"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          All Employers
        </Link>
      </div>
    );
  }

  return (
    <>
      <EmployerDetails employer={employer} />
      <EmployerJobs employer={employer} jobs={jobs} />
    </>
  );
}
