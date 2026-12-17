import Link from "next/link";
import { ArrowRight } from "lucide-react";

import ProfessionalCard from "@/components/public/professionals/ProfessionalCard";

import {
  featuredProfessionals,
} from "@/constants/featuredProfessionals";

import type {
  Professional,
} from "@/types/professional";

interface RelatedProfessionalsProps {
  currentProfessional: Professional;
}

export default function RelatedProfessionals({
  currentProfessional,
}: RelatedProfessionalsProps) {
  function getScore(
    professional: Professional
  ) {
    return (
      Number(
        professional.specialty ===
          currentProfessional.specialty
      ) * 3 +

      Number(
        professional.location ===
          currentProfessional.location
      ) * 2 +

      Number(professional.isVerified)
    );
  }

  const relatedProfessionals =
    featuredProfessionals
      .filter(
        (professional) =>
          professional.id !==
          currentProfessional.id
      )
      .sort(
        (a, b) =>
          getScore(b) - getScore(a)
      )
      .slice(0, 4);

  if (relatedProfessionals.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-14 lg:py-20">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-2xl font-bold text-brand-dark sm:text-3xl">
              Explore Similar Professionals
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Discover more qualified healthcare
              professionals across specialties.
            </p>

          </div>

          <Link
            href="/professionals"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
          >

            View All Professionals

            <ArrowRight size={18} />

          </Link>

        </div>

        {/* Professional Cards */}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {relatedProfessionals.map(
            (professional) => (
              <ProfessionalCard
                key={professional.id}
                professional={professional}
              />
            )
          )}

        </div>

      </div>

    </section>
  );
}