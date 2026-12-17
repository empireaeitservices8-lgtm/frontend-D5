
"use client";

import {
  UserRound,
  Camera,
  MapPin,
  BriefcaseBusiness,
  LoaderCircle,
} from "lucide-react";

import type { JobSeekerProfile } from "@/types/profile";
import { getProfileCompletion } from "@/utils/profileCompletion";

interface ProfileHeaderProps {
  profile: JobSeekerProfile;
  onImageChange: (file: File) => void;
  uploading: boolean;
  previewUrl?: string;
}

export default function ProfileHeader({
  profile,
  onImageChange,
  uploading,
  previewUrl,
}: ProfileHeaderProps) {
  const { percentage, completedSections, totalSections } =
    getProfileCompletion(profile);

  const imageUrl = previewUrl || profile.profileImage;

  return (
    <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-6 text-white sm:p-8">
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-emerald-100 text-brand-primary sm:h-28 sm:w-28">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt="Profile photograph"
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={45} strokeWidth={1.5} />
            )}
          </div>

          <label className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-emerald-700 bg-white text-brand-primary shadow-md">
            {uploading ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Camera size={17} />
            )}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload profile photo"
              disabled={uploading}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];

                if (file) onImageChange(file);

                e.target.value = "";
              }}
            />
          </label>
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="break-words text-2xl font-semibold sm:text-3xl">
            {profile.fullName || "Your Name"}
          </h2>

          <div className="mt-3 flex items-center gap-2 text-sm text-emerald-100">
            <BriefcaseBusiness size={17} />
            {profile.designation || "Healthcare Professional"}
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm text-emerald-100">
            <MapPin size={17} />
            {[profile.city, profile.state, profile.country]
              .filter(Boolean)
              .join(", ") || "Location not added"}
          </div>

          {profile.openToWork && (
            <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-emerald-100">
              Open to Work
            </span>
          )}
        </div>
      </div>

      <div className="mt-7 border-t border-white/20 pt-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">
            Profile Completion
          </p>

          <p className="text-xl font-semibold">
            {percentage}%
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Profile completion"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="h-full rounded-full bg-emerald-300 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-3 text-xs text-emerald-100">
          {completedSections} of {totalSections} essential
          profile sections completed.
        </p>
      </div>
    </section>
  );
}
