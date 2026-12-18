"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import ProfessionalDetails from "@/components/public/professionals/ProfessionalDetails";
import { publicService } from "@/services/publicService";
import type { DetailedProfessional } from "@/types/professionalDetails";

export default function ProfessionalDetailsPage() {
  const params = useParams<{ id: string }>();
  const [professional, setProfessional] = useState<DetailedProfessional | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicService
      .getProfessionalById(params.id)
      .then((raw) => {
        const d = (raw.details as Record<string, unknown>) || {};
        setProfessional({
          id: String(raw.id),
          fullName: String(raw.fullName),
          initials: String(raw.initials || "HP"),
          designation: String(raw.designation || "Healthcare Professional"),
          specialty: String(raw.specialty || "Healthcare"),
          qualification: String(raw.qualification || ""),
          experienceYears: Number(raw.experienceYears || 0),
          location: String(raw.location || ""),
          rating: Number(raw.rating || 0),
          reviewCount: Number(raw.reviewCount || 0),
          skills: Array.isArray(raw.skills) ? (raw.skills as string[]) : [],
          availability:
            (raw.availability as DetailedProfessional["availability"]) ||
            "OPEN_TO_WORK",
          isVerified: Boolean(raw.isVerified),
          isFeatured: Boolean(raw.isFeatured),
          connectionCount: Number(raw.connectionCount || 0),
          ratingDistribution:
            (raw.ratingDistribution as Record<string, number>) || undefined,
          profileImage: raw.profileImage ? String(raw.profileImage) : undefined,
          avatarColor: String(
            raw.avatarColor || "bg-emerald-100 text-emerald-700"
          ),
          details: {
            summary: String(d.summary || ""),
            education: Array.isArray(d.education)
              ? (d.education as DetailedProfessional["details"]["education"])
              : [],
            experience: Array.isArray(d.experience)
              ? (d.experience as DetailedProfessional["details"]["experience"])
              : [],
            certifications: Array.isArray(d.certifications)
              ? (d.certifications as DetailedProfessional["details"]["certifications"])
              : [],
            registrations: Array.isArray(d.registrations)
              ? (d.registrations as DetailedProfessional["details"]["registrations"])
              : [],
            languages: Array.isArray(d.languages)
              ? (d.languages as string[])
              : [],
            specializations: Array.isArray(d.specializations)
              ? (d.specializations as string[])
              : [],
            preferredLocations: Array.isArray(d.preferredLocations)
              ? (d.preferredLocations as string[])
              : [],
            preferredJobTypes: Array.isArray(d.preferredJobTypes)
              ? (d.preferredJobTypes as string[])
              : [],
            portfolio: Array.isArray(d.portfolio)
              ? (d.portfolio as DetailedProfessional["details"]["portfolio"])
              : [],
            reviews: Array.isArray(d.reviews)
              ? (d.reviews as DetailedProfessional["details"]["reviews"])
              : [],
          },
        });
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Profile not found.")
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading professional profile...
      </div>
    );
  }

  if (error || !professional) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-dark">
          Professional Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          href="/professionals"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          All Professionals
        </Link>
      </div>
    );
  }

  return <ProfessionalDetails professional={professional} />;
}
