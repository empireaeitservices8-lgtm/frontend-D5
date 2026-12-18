
"use client";

import { useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
  ArrowLeft,
  ChevronRight,
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  Star,
  HeartPulse,
  Award,
  Languages,
  ShieldCheck,
  FolderOpen,
  MessageSquare,
  CheckCircle2,
  CalendarDays,
  ArrowUpRight,
  Users,
  Sparkles,
  Flag,
  X,
} from "lucide-react";

import ProfessionalActions from "@/components/public/professionals/ProfessionalActions";
import { apiRequest } from "@/lib/api";

import type {
  DetailedProfessional,
} from "@/types/professionalDetails";

interface ProfessionalDetailsProps {
  professional: DetailedProfessional;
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

const sectionClass =
  "rounded-2xl border border-slate-200 bg-white p-6 sm:p-8";

export default function ProfessionalDetails({
  professional,
}: ProfessionalDetailsProps) {
  const { details } = professional;
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("INAPPROPRIATE_CONTENT");
  const [reportDesc, setReportDesc] = useState("");
  const [reportFeedback, setReportFeedback] = useState("");
  const [reporting, setReporting] = useState(false);

  async function handleReportReview() {
    if (!reportTargetId || reporting) return;
    setReporting(true);
    setReportFeedback("");
    try {
      await apiRequest(`/reviews/${encodeURIComponent(reportTargetId)}/report`, {
        method: "POST",
        body: JSON.stringify({
          reason: reportReason,
          description: reportDesc.trim() || undefined,
        }),
      });
      setReportTargetId(null);
      setReportDesc("");
      setReportFeedback("Review reported for Admin moderation.");
    } catch (err) {
      setReportFeedback(
        err instanceof Error
          ? err.message
          : "Sign in to submit a review moderation report."
      );
    } finally {
      setReporting(false);
    }
  }

  const availability =
    availabilityStyles[professional.availability] ||
    availabilityStyles.OPEN_TO_WORK;
  const avatarColor =
    professional.avatarColor || "bg-emerald-100 text-emerald-700";
  const isHexAvatar = avatarColor.startsWith("#");

  const overviewItems = [
    {
      icon: BriefcaseBusiness,
      label: "Experience",
      value: `${professional.experienceYears} Years`,
    },
    {
      icon: GraduationCap,
      label: "Qualification",
      value: professional.qualification,
    },
    {
      icon: HeartPulse,
      label: "Specialty",
      value: professional.specialty,
    },
    {
      icon: MapPin,
      label: "Location",
      value: professional.location,
    },
  ];

  return (
    <div className="bg-brand-background">

      {/* Breadcrumb */}

      <div className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-5 py-5 text-sm text-slate-500 sm:px-8">

          <Link
            href="/"
            className="hover:text-brand-primary"
          >
            Home
          </Link>

          <ChevronRight size={14} />

          <Link
            href="/professionals"
            className="hover:text-brand-primary"
          >
            Professionals
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-brand-dark">
            {professional.fullName}
          </span>

        </div>

      </div>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {/* Back Button */}

        <Link
          href="/professionals"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
        >
          <ArrowLeft size={17} />

          Back to Professionals
        </Link>

        {/* Profile Header */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

          {/* Cover Banner */}

          <div className="relative h-40 overflow-hidden bg-gradient-to-r from-emerald-950 to-emerald-700 sm:h-52">

            <div className="absolute -right-16 -top-24 h-96 w-96 rounded-full border border-white/10" />

            <div className="absolute right-20 top-10 h-64 w-64 rounded-full border border-white/10" />

            <HeartPulse
              size={150}
              strokeWidth={0.7}
              className="absolute right-10 top-8 text-white/15"
            />

          </div>

          {/* Profile Information */}

          <div className="relative px-6 pb-8 sm:px-8">

            {/* Profile Image */}

            <div
              className={`relative -mt-14 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white shadow-md sm:h-32 sm:w-32 ${
                isHexAvatar ? "" : avatarColor
              }`}
              style={
                isHexAvatar
                  ? {
                      backgroundColor: `${avatarColor}25`,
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
                  sizes="128px"
                  className="object-cover"
                  fallback={
                    <span className="text-4xl font-extrabold">
                      {professional.initials}
                    </span>
                  }
                />
              ) : (
                <span className="text-4xl font-extrabold">
                  {professional.initials}
                </span>
              )}

            </div>

            <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">

              <div>

                <div className="flex flex-wrap items-center gap-3">

                  <h1 className="text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
                    {professional.fullName}
                  </h1>

                  {professional.isVerified && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">

                      <BadgeCheck size={17} />

                      Verified Professional

                    </span>
                  )}

                  {professional.isFeatured && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">

                      <Sparkles size={15} />

                      Featured Profile

                    </span>
                  )}

                </div>

                <p className="mt-3 text-lg font-semibold text-brand-secondary">
                  {professional.designation}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {professional.qualification}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-500">

                  <span className="flex items-center gap-2">

                    <MapPin size={17} />

                    {professional.location}

                  </span>

                  <span className="flex items-center gap-2">

                    <BriefcaseBusiness size={17} />

                    {professional.experienceYears} years experience

                  </span>

                  {typeof professional.connectionCount === "number" && (
                    <span className="flex items-center gap-2">

                      <Users size={17} />

                      {professional.connectionCount} connections

                    </span>
                  )}

                  {professional.reviewCount > 0 ? (
                    <span className="flex items-center gap-2">

                      <Star
                        size={18}
                        className="fill-amber-400 text-amber-400"
                      />

                      <span className="font-semibold text-brand-dark">
                        {professional.rating.toFixed(1)}
                      </span>

                      ({professional.reviewCount} reviews)

                    </span>
                  ) : (
                    <span className="text-slate-400">No reviews yet</span>
                  )}

                </div>

              </div>

              {/* Availability */}

              <span
                className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${availability.className}`}
              >

                <span
                  className={`h-2.5 w-2.5 rounded-full ${availability.dot}`}
                />

                {availability.label}

              </span>

            </div>

            <p className="mt-5 text-xs text-slate-500">
              Verified healthcare professional profile and published portfolio.
            </p>

          </div>

        </section>

        {/* Main Profile Content */}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">

          {/* Left Column */}

          <div className="min-w-0 space-y-6">

            {/* Professional Summary */}

            <section className={sectionClass}>

              <h2 className="text-xl font-bold text-brand-dark">
                Professional Summary
              </h2>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                {details.summary}
              </p>

            </section>

            {/* Professional Overview */}

            <section className={sectionClass}>

              <h2 className="text-xl font-bold text-brand-dark">
                Professional Overview
              </h2>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">

                {overviewItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3"
                    >

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">

                        <Icon size={22} />

                      </div>

                      <div>

                        <p className="text-xs text-slate-500">
                          {item.label}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-brand-dark">
                          {item.value}
                        </p>

                      </div>

                    </div>
                  );
                })}

              </div>

            </section>

            {/* Work Experience */}

            <section className={sectionClass}>

              <div className="flex items-center gap-3">

                <BriefcaseBusiness
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Work Experience
                </h2>

              </div>

              <div className="mt-6 space-y-6">

                {details.experience.length > 0 ? (
                  details.experience.map(
                    (experience) => (
                      <div
                        key={experience.id}
                        className="relative border-l-2 border-emerald-100 pb-2 pl-6"
                      >

                        <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-600" />

                        <h3 className="font-bold text-brand-dark">
                          {experience.designation}
                        </h3>

                        {experience.organization && (
                          <p className="mt-1 text-sm font-medium text-brand-secondary">
                            {experience.organization}
                          </p>
                        )}

                        {experience.location && (
                          <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">

                            <MapPin size={14} />

                            {experience.location}

                          </p>
                        )}

                        {experience.startDate && (
                          <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">

                            <CalendarDays size={14} />

                            {experience.startDate}
                            {" — "}
                            {experience.isCurrent
                              ? "Present"
                              : experience.endDate ??
                                "Not provided"}

                          </p>
                        )}

                        <p className="mt-3 text-sm leading-7 text-slate-600">
                          {experience.description}
                        </p>

                      </div>
                    )
                  )
                ) : (
                  <p className="text-sm text-slate-500">
                    No work experience details provided.
                  </p>
                )}

              </div>

            </section>

            {/* Education */}

            <section className={sectionClass}>

              <div className="flex items-center gap-3">

                <GraduationCap
                  size={24}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Education & Qualifications
                </h2>

              </div>

              <div className="mt-6 space-y-4">

                {details.education.length > 0 ? (
                  details.education.map(
                    (education) => (
                      <div
                        key={education.id}
                        className="flex items-start gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
                      >

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-brand-secondary">

                          <GraduationCap size={22} />

                        </div>

                        <div>

                          <h3 className="font-semibold text-brand-dark">
                            {education.degree}
                          </h3>

                          {education.institution && (
                            <p className="mt-1 text-sm text-slate-600">
                              {education.institution}
                            </p>
                          )}

                          {education.fieldOfStudy && (
                            <p className="mt-1 text-sm text-slate-500">
                              {education.fieldOfStudy}
                            </p>
                          )}

                          {education.startYear && (
                            <p className="mt-2 text-xs text-slate-500">

                              {education.startYear}

                              {education.endYear
                                ? ` — ${education.endYear}`
                                : ""}

                            </p>
                          )}

                        </div>

                      </div>
                    )
                  )
                ) : (
                  <p className="text-sm text-slate-500">
                    No education details provided.
                  </p>
                )}

              </div>

            </section>

            {/* Professional Skills */}

            <section className={sectionClass}>

              <h2 className="text-xl font-bold text-brand-dark">
                Professional Skills
              </h2>

              <div className="mt-5 flex flex-wrap gap-3">

                {professional.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
                  >

                    <CheckCircle2 size={15} />

                    {skill}

                  </span>
                ))}

                {professional.skills.length === 0 && (
                  <p className="text-sm text-slate-500">
                    No skills provided.
                  </p>
                )}

              </div>

            </section>

            {/* Specializations */}

            <section className={sectionClass}>

              <h2 className="text-xl font-bold text-brand-dark">
                Healthcare Specializations
              </h2>

              <div className="mt-5 flex flex-wrap gap-3">

                {details.specializations.map(
                  (specialization) => (
                    <span
                      key={specialization}
                      className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700"
                    >
                      {specialization}
                    </span>
                  )
                )}

              </div>

            </section>

            {/* Certifications */}

            <section className={sectionClass}>

              <div className="flex items-center gap-3">

                <Award
                  size={24}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Professional Certifications
                </h2>

              </div>

              <div className="mt-6 space-y-4">

                {details.certifications.length > 0 ? (
                  details.certifications.map(
                    (certification) => (
                      <div
                        key={certification.id}
                        className="flex items-start gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
                      >

                        <Award
                          size={25}
                          className="shrink-0 text-brand-secondary"
                        />

                        <div>

                          <h3 className="font-semibold text-brand-dark">
                            {certification.name}
                          </h3>

                          {certification.issuingOrganization && (
                            <p className="mt-1 text-sm text-slate-500">
                              {certification.issuingOrganization}
                            </p>
                          )}

                          {certification.issuedYear && (
                            <p className="mt-2 text-xs text-slate-500">
                              Issued: {certification.issuedYear}
                            </p>
                          )}

                          {certification.expiryYear && (
                            <p className="mt-1 text-xs text-slate-500">
                              Expiry: {certification.expiryYear}
                            </p>
                          )}

                        </div>

                      </div>
                    )
                  )
                ) : (
                  <p className="text-sm leading-7 text-slate-500">
                    No public certifications have
                    been added to this profile.
                  </p>
                )}

              </div>

            </section>

            {/* Professional Registrations */}

            {details.registrations && details.registrations.length > 0 && (
              <section className={sectionClass}>
                <div className="flex items-center gap-3">
                  <ShieldCheck size={23} className="text-brand-secondary" />
                  <h2 className="text-xl font-bold text-brand-dark">
                    Professional Registrations
                  </h2>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {details.registrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 text-xs"
                    >
                      <p className="font-semibold text-brand-dark">
                        {reg.councilName}
                      </p>
                      <p className="mt-1 text-slate-600">
                        Registration #: {reg.registrationNumber}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Languages */}

            <section className={sectionClass}>

              <div className="flex items-center gap-3">

                <Languages
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Languages
                </h2>

              </div>

              <div className="mt-5 flex flex-wrap gap-3">

                {details.languages.map((language) => (
                  <span
                    key={language}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
                  >
                    {language}
                  </span>
                ))}

              </div>

            </section>

            {/* Portfolio */}

            <section className={sectionClass}>

              <div className="flex items-center gap-3">

                <FolderOpen
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Professional Portfolio
                </h2>

              </div>

              <div className="mt-5 space-y-4">

                {details.portfolio.length > 0 ? (
                  details.portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >

                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-brand-dark">
                          {item.title}
                        </h3>
                        {item.category && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                            {item.category}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        {item.description}
                      </p>

                      {item.url &&
                        /^https?:\/\//i.test(item.url) && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
                          >

                            View Portfolio

                            <ArrowUpRight size={15} />

                          </a>
                        )}

                    </div>
                  ))
                ) : (
                  <p className="text-sm leading-7 text-slate-500">
                    No portfolio items have been
                    added to this profile.
                  </p>
                )}

              </div>

            </section>

            {/* Reviews */}

            <section className={sectionClass}>

              <div className="flex items-center gap-3">

                <MessageSquare
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Professional Reviews
                </h2>

              </div>

              {professional.reviewCount > 0 && (
                <div className="mt-6 grid gap-5 rounded-xl bg-slate-50 p-5 sm:grid-cols-[auto_1fr]">
                  <div className="flex items-center gap-4">
                    <p className="text-4xl font-bold text-brand-dark">
                      {professional.rating.toFixed(1)}
                    </p>
                    <div>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            size={19}
                            className={
                              index < Math.round(professional.rating)
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        Based on {professional.reviewCount} verified{" "}
                        {professional.reviewCount === 1 ? "review" : "reviews"}
                      </p>
                    </div>
                  </div>
                  {professional.ratingDistribution && (
                    <div className="space-y-1.5 text-xs text-slate-600">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count =
                          professional.ratingDistribution?.[String(star)] ?? 0;
                        const pct =
                          professional.reviewCount > 0
                            ? Math.round((count / professional.reviewCount) * 100)
                            : 0;
                        return (
                          <div key={star} className="flex items-center gap-2">
                            <span className="w-7 text-right font-medium">{star}★</span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-amber-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-6 text-right text-slate-400">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {reportFeedback && (
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                  {reportFeedback}
                </p>
              )}

              <div className="mt-5 space-y-4">

                {details.reviews.length > 0 ? (
                  details.reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-xl border border-slate-100 p-4"
                    >

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <div>

                          <h3 className="text-sm font-semibold text-brand-dark">
                            {review.reviewerName}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {review.reviewerRole}
                          </p>

                        </div>

                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 text-sm font-semibold">

                            <Star
                              size={16}
                              className="fill-amber-400 text-amber-400"
                            />

                            {review.rating.toFixed(1)}

                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setReportTargetId(review.id);
                              setReportFeedback("");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-50"
                          >
                            <Flag size={11} />
                            Report
                          </button>
                        </div>

                      </div>

                      {review.comment && (
                        <p className="mt-4 text-sm leading-7 text-slate-600">
                          {review.comment}
                        </p>
                      )}

                      <p className="mt-3 text-xs text-slate-400">
                        {review.date}
                      </p>

                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No reviews yet.
                  </p>
                )}

              </div>

              {reportTargetId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                  <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="text-base font-semibold text-brand-dark">
                        Report Inappropriate Review
                      </h3>
                      <button
                        type="button"
                        onClick={() => setReportTargetId(null)}
                        className="rounded-lg p-1 text-slate-500"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <div className="mt-4 space-y-3 text-xs">
                      <select
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      >
                        <option value="INAPPROPRIATE_CONTENT">Inappropriate Content</option>
                        <option value="HARASSMENT">Harassment</option>
                        <option value="SPAM">Spam</option>
                        <option value="SCAM_OR_FRAUD">Misleading / Fraud</option>
                        <option value="IMPERSONATION">Impersonation</option>
                        <option value="OTHER">Other</option>
                      </select>
                      <textarea
                        rows={3}
                        value={reportDesc}
                        onChange={(e) => setReportDesc(e.target.value)}
                        placeholder="Optional moderation context..."
                        className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                      />
                    </div>
                    <div className="mt-4 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReportTargetId(null)}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={reporting}
                        onClick={() => void handleReportReview()}
                        className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {reporting ? "Submitting..." : "Submit Report"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </section>

          </div>

          {/* Right Sidebar */}

          <aside className="space-y-6">

            {/* Recruitment Actions */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <h2 className="text-lg font-bold text-brand-dark">
                Connect with Professional
              </h2>

              <p className="mb-6 mt-3 text-sm leading-6 text-slate-500">
                Interested in this candidate?
                Shortlist their profile or invite
                them to a relevant job opportunity.
              </p>

              <ProfessionalActions
                professionalId={professional.id}
                professionalName={professional.fullName}
                canInvite={
                  professional.availability !==
                  "NOT_AVAILABLE"
                }
              />

            </div>

            {/* Availability and Preferences */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <h2 className="text-lg font-bold text-brand-dark">
                Career Preferences
              </h2>

              <div className="mt-6">

                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Availability
                </p>

                <span
                  className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${availability.className}`}
                >

                  <span
                    className={`h-2 w-2 rounded-full ${availability.dot}`}
                  />

                  {availability.label}

                </span>

              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">

                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Preferred Locations
                </p>

                <div className="mt-3 space-y-3">

                  {details.preferredLocations.map(
                    (location) => (
                      <div
                        key={location}
                        className="flex items-center gap-2 text-sm text-slate-600"
                      >

                        <MapPin
                          size={17}
                          className="text-brand-secondary"
                        />

                        {location}

                      </div>
                    )
                  )}

                </div>

              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">

                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Preferred Job Types
                </p>

                <div className="mt-3 flex flex-wrap gap-2">

                  {details.preferredJobTypes.map(
                    (jobType) => (
                      <span
                        key={jobType}
                        className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                      >
                        {jobType}
                      </span>
                    )
                  )}

                </div>

              </div>

            </div>

            {/* Verification Status */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <div className="flex items-center gap-3">

                <ShieldCheck
                  size={24}
                  className="text-brand-secondary"
                />

                <h2 className="text-lg font-bold text-brand-dark">
                  Verification Status
                </h2>

              </div>

              <div
                className={`mt-5 rounded-xl p-4 ${
                  professional.isVerified
                    ? "bg-emerald-50"
                    : "bg-slate-50"
                }`}
              >

                <p className="text-sm font-semibold text-brand-dark">

                  {professional.isVerified
                    ? "Verified Healthcare Professional"
                    : "Pending Verification"}

                </p>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {professional.isVerified
                    ? "Credentials and registration records have been verified by D5 Connect moderation."
                    : "Credential verification is pending admin review."}
                </p>

              </div>

            </div>

            {/* Privacy Notice */}

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">

              <div className="flex items-center gap-2">

                <ShieldCheck
                  size={22}
                  className="text-emerald-700"
                />

                <h3 className="text-sm font-bold text-emerald-900">
                  Profile Privacy
                </h3>

              </div>

              <p className="mt-3 text-xs leading-6 text-emerald-800">
                Private contact information, resumes
                and personal documents are not
                displayed on public profiles.
                Recruitment communication should
                take place through authorised
                platform features.
              </p>

            </div>

          </aside>

        </div>

      </div>

    </div>
  );
}
