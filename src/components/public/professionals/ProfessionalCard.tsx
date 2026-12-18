
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  Star,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import type { Professional } from "@/types/professional";

interface ProfessionalCardProps {
  professional: Professional;
}

const availabilityStyles = {
  OPEN_TO_WORK: {
    label: "Open to Work",
    className: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },

  AVAILABLE_IMMEDIATELY: {
    label: "Available Immediately",
    className: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },

  NOT_AVAILABLE: {
    label: "Not Available",
    className: "bg-slate-100 text-slate-500",
    dot: "bg-slate-400",
  },
};

export default function ProfessionalCard({
  professional,
}: ProfessionalCardProps) {
  const availability =
    availabilityStyles[professional.availability] ||
    availabilityStyles.OPEN_TO_WORK;
  const avatarColor =
    professional.avatarColor || "bg-emerald-100 text-emerald-700";
  const isHexAvatar = avatarColor.startsWith("#");
  const skills = Array.isArray(professional.skills)
    ? professional.skills
    : [];

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-emerald-300 hover:shadow-md">

      {/* Profile Image */}

      <div className="flex items-start justify-between gap-3">

        <div
          className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full ${
            isHexAvatar ? "" : avatarColor
          }`}
          style={
            isHexAvatar
              ? {
                  backgroundColor: `${avatarColor}18`,
                  color: avatarColor,
                }
              : undefined
          }
        >

          {professional.profileImage ? (
            <SafeImage
              src={professional.profileImage}
              alt={professional.fullName}
              fill
              sizes="64px"
              className="object-cover"
              fallback={
                <span className="text-xl font-bold">
                  {professional.initials}
                </span>
              }
            />
          ) : (
            <span className="text-xl font-bold">
              {professional.initials}
            </span>
          )}

        </div>

        <div className="flex flex-col items-end gap-1.5">
          {professional.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">

              <BadgeCheck size={15} />

              Verified

            </span>
          )}
          {professional.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">

              <Sparkles size={12} />

              Featured

            </span>
          )}
        </div>

      </div>

      {/* Professional Information */}

      <div className="mt-5">

        <Link
          href={`/professionals/${professional.id}`}
          className="break-words text-lg font-bold text-brand-dark hover:text-brand-secondary"
        >

          {professional.fullName}

        </Link>

        <p className="mt-1 text-sm font-medium text-brand-secondary">

          {professional.designation}

        </p>

        <span className="mt-3 inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">

          {professional.specialty}

        </span>

      </div>

      {/* Qualification and Experience */}

      <div className="mt-5 space-y-3">

        <div className="flex items-start gap-2 text-sm text-slate-500">

          <GraduationCap
            size={17}
            className="mt-0.5 shrink-0 text-brand-secondary"
          />

          <span>
            {professional.qualification}
          </span>

        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">

          <BriefcaseBusiness
            size={17}
            className="shrink-0 text-brand-secondary"
          />

          <span>
            {professional.experienceYears} years experience
          </span>

        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">

          <MapPin
            size={17}
            className="shrink-0 text-brand-secondary"
          />

          <span>
            {professional.location}
          </span>

        </div>

      </div>

      {/* Rating */}

      <div className="mt-5 flex items-center gap-2">

        {professional.reviewCount > 0 ? (
          <>
            <Star
              size={18}
              className="fill-amber-400 text-amber-400"
            />

            <span className="text-sm font-bold text-brand-dark">

              {professional.rating.toFixed(1)}

            </span>

            <span className="text-xs text-slate-500">

              ({professional.reviewCount} reviews)

            </span>
          </>
        ) : (
          <span className="text-xs text-slate-500">
            No reviews yet
          </span>
        )}

      </div>

      {/* Skills */}

      <div className="mb-5 mt-5 flex flex-wrap gap-2">

        {skills
          .slice(0, 3)
          .map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
            >
              {skill}
            </span>
          ))}

        {skills.length > 3 && (
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">

            +{skills.length - 3} more

          </span>
        )}

      </div>

      {/* Card Footer */}

      <div className="mt-auto border-t border-slate-100 pt-5">

        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${availability.className}`}
        >

          <span
            className={`h-2 w-2 rounded-full ${availability.dot}`}
          />

          {availability.label}

        </span>

       <Link
  href={`/professionals/${professional.id}`}
  className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-brand-primary hover:bg-brand-primary hover:text-white"
>
  View Profile

  <ArrowRight size={18} />
</Link>

      </div>

    </article>
  );
}
