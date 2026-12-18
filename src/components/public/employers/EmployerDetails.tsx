
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  UsersRound,
  ChevronRight,
  HeartPulse,
  Stethoscope,
  CheckCircle2,
  Globe,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";

import type {
  DetailedEmployer,
} from "@/types/employerDetails";
import EmployerMessageButton from "./EmployerMessageButton";

interface EmployerDetailsProps {
  employer: DetailedEmployer;
}

export default function EmployerDetails({
  employer,
}: EmployerDetailsProps) {
  const { details } = employer;

  const overviewItems = [
    {
      icon: Building2,
      label: "Organisation Type",
      value: employer.organizationType,
    },
    {
      icon: MapPin,
      label: "Location",
      value: employer.location,
    },
    {
      icon: CalendarDays,
      label: "Established",
      value: details.establishedYear ?? "Not provided",
    },
    {
      icon: UsersRound,
      label: "Organisation Size",
      value: details.employeeCount ?? "Not provided",
    },
  ];

  const brandColor = employer.brandColor || "bg-emerald-50 text-emerald-700";
  const isHexColor = brandColor.startsWith("#");

  return (
    <div className="bg-brand-background">

      {/* Breadcrumb */}

      <div className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-5 py-5 text-sm text-slate-500 sm:px-8">

          <Link href="/" className="hover:text-brand-primary">
            Home
          </Link>

          <ChevronRight size={14} />

          <Link
            href="/employers"
            className="hover:text-brand-primary"
          >
            Employers
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-brand-dark">
            {employer.name}
          </span>

        </div>

      </div>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {/* Back Button */}

        <Link
          href="/employers"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Employers
        </Link>

        {/* Employer Profile Header */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

          {/* Cover Banner */}

          <div className="relative h-44 overflow-hidden bg-gradient-to-r from-emerald-950 to-emerald-700 sm:h-60">

            {details.coverImage ? (
              <SafeImage
                src={details.coverImage}
                alt={`${employer.name} cover`}
                fill
                sizes="100vw"
                className="object-cover"
              />
            ) : (
              <>
                <div className="absolute -right-16 -top-24 h-96 w-96 rounded-full border border-white/10" />

                <div className="absolute right-20 top-10 h-64 w-64 rounded-full border border-white/10" />

                <HeartPulse
                  size={150}
                  strokeWidth={0.7}
                  className="absolute right-10 top-8 text-white/15"
                />
              </>
            )}

          </div>

          {/* Profile Information */}

          <div className="relative px-6 pb-8 sm:px-8">

            <div
              className={`relative -mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white shadow-md sm:h-28 sm:w-28 ${
                isHexColor ? "" : brandColor
              }`}
              style={
                isHexColor
                  ? {
                      backgroundColor: `${brandColor}20`,
                      color: brandColor,
                    }
                  : undefined
              }
            >

              {employer.logo ? (
                <SafeImage
                  src={employer.logo}
                  alt={`${employer.name} logo`}
                  fill
                  sizes="112px"
                  className="object-contain bg-white p-3"
                  fallback={
                    <span className="text-3xl font-extrabold">
                      {employer.initials}
                    </span>
                  }
                />
              ) : (
                <span className="text-3xl font-extrabold">
                  {employer.initials}
                </span>
              )}

            </div>

            <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

              <div>

                <div className="flex flex-wrap items-center gap-3">

                  <h1 className="text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
                    {employer.name}
                  </h1>

                  {employer.isVerified && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      <BadgeCheck size={16} />
                      Verified Employer
                    </span>
                  )}

                </div>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">

                  <span className="flex items-center gap-2">
                    <Building2 size={17} />
                    {employer.organizationType}
                  </span>

                  <span className="flex items-center gap-2">
                    <MapPin size={17} />
                    {employer.location}
                  </span>

                </div>

              </div>

              <div className="flex flex-wrap gap-3">

                <Link
                  href="#open-jobs"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
                >
                  <BriefcaseBusiness size={18} />
                  View Open Jobs
                  <ArrowRight size={17} />
                </Link>

                <EmployerMessageButton employerId={employer.id} />

                {details.website && (
                  <a
                    href={details.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-brand-dark hover:bg-slate-50"
                  >
                    <Globe size={17} />
                    Website
                    <ArrowUpRight size={15} />
                  </a>
                )}

              </div>

            </div>

            <p className="mt-5 text-xs text-slate-500">
              Demonstration employer profile. Organisation details,
              verification and recruitment information are illustrative.
            </p>

          </div>

        </section>

        {/* Main Content */}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">

          {/* Left Column */}

          <div className="space-y-6">

            {/* About Organisation */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                About the Organisation
              </h2>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                {details.description}
              </p>

            </section>

            {/* Organisation Overview */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                Organisation Overview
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

            {/* Departments */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <div className="flex items-center gap-3">

                <Stethoscope
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Healthcare Departments
                </h2>

              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">

                {details.departments.map((department) => (
                  <div
                    key={department}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >

                    <HeartPulse
                      size={19}
                      className="shrink-0 text-brand-secondary"
                    />

                    <span className="text-sm font-medium text-slate-700">
                      {department}
                    </span>

                  </div>
                ))}

              </div>

            </section>

            {/* Healthcare Specialties */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                Healthcare Specialties
              </h2>

              <div className="mt-5 flex flex-wrap gap-3">

                {details.specialties.map((specialty) => (
                  <span
                    key={specialty}
                    className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
                  >
                    {specialty}
                  </span>
                ))}

              </div>

            </section>

            {/* Workplace Culture */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                Workplace Culture
              </h2>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                {details.workplaceCulture}
              </p>

            </section>

            {/* Employee Benefits */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                Employee Benefits
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">

                {details.benefits.map((benefit) => (
                  <div
                    key={benefit}
                    className="flex items-center gap-3"
                  >

                    <CheckCircle2
                      size={20}
                      className="shrink-0 text-emerald-600"
                    />

                    <span className="text-sm text-slate-600">
                      {benefit}
                    </span>

                  </div>
                ))}

              </div>

            </section>

          </div>

          {/* Right Sidebar */}

          <aside className="space-y-6">

            {/* Recruitment Status */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">
                  <BriefcaseBusiness size={24} />
                </div>

                <h2 className="text-lg font-bold text-brand-dark">
                  Recruitment
                </h2>

              </div>

              <div className="mt-6 rounded-xl bg-slate-50 p-5 text-center">

                <p className="text-4xl font-bold text-brand-primary">
                  {employer.openJobs}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Sample Open Job Count
                </p>

              </div>

              <div className="mt-5 flex items-center justify-center gap-2">

                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    employer.openJobs > 0
                      ? "bg-emerald-500"
                      : "bg-slate-400"
                  }`}
                />

                <span className="text-sm font-medium text-slate-600">
                  {employer.openJobs > 0
                    ? "Currently Hiring"
                    : "No Active Vacancies"}
                </span>

              </div>

              <Link
                href="#open-jobs"
                className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
              >
                Explore Jobs
                <ArrowRight size={17} />
              </Link>

            </div>

            {/* Contact Information */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <h2 className="text-lg font-bold text-brand-dark">
                Contact Information
              </h2>

              <div className="mt-6 space-y-5">

                <div className="flex items-start gap-3">

                  <MapPin
                    size={20}
                    className="mt-1 shrink-0 text-brand-secondary"
                  />

                  <div>

                    <p className="text-xs text-slate-500">
                      Address / Location
                    </p>

                    <p className="mt-1 text-sm font-medium leading-6 text-brand-dark">
                      {details.address}
                    </p>

                  </div>

                </div>

                {details.website && (
                  <div className="flex items-start gap-3">

                    <Globe
                      size={20}
                      className="shrink-0 text-brand-secondary"
                    />

                    <div className="min-w-0">

                      <p className="text-xs text-slate-500">
                        Website
                      </p>

                      <a
                        href={details.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block break-all text-sm font-medium text-brand-secondary hover:underline"
                      >
                        {details.website}
                      </a>

                    </div>

                  </div>
                )}

                {details.email && (
                  <div className="flex items-start gap-3">

                    <Mail
                      size={20}
                      className="shrink-0 text-brand-secondary"
                    />

                    <div className="min-w-0">

                      <p className="text-xs text-slate-500">
                        Email
                      </p>

                      <a
                        href={`mailto:${details.email}`}
                        className="mt-1 block break-all text-sm font-medium text-brand-secondary"
                      >
                        {details.email}
                      </a>

                    </div>

                  </div>
                )}

                {details.phone && (
                  <div className="flex items-start gap-3">

                    <Phone
                      size={20}
                      className="shrink-0 text-brand-secondary"
                    />

                    <div>

                      <p className="text-xs text-slate-500">
                        Phone
                      </p>

                      <a
                        href={`tel:${details.phone}`}
                        className="mt-1 block text-sm font-medium text-brand-secondary"
                      >
                        {details.phone}
                      </a>

                    </div>

                  </div>
                )}

                {!details.website &&
                  !details.email &&
                  !details.phone && (
                    <p className="text-xs leading-6 text-slate-500">
                      Additional contact information has not been provided.
                    </p>
                  )}

              </div>

              {details.mapUrl && (
                <a
                  href={details.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
                >
                  <MapPin size={17} />
                  View on Google Maps
                  <ArrowUpRight size={15} />
                </a>
              )}

            </div>

            {/* Safety Notice */}

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">

              <div className="flex items-center gap-2">

                <ShieldCheck
                  size={23}
                  className="text-emerald-700"
                />

                <h3 className="text-sm font-bold text-emerald-900">
                  Safe Recruitment
                </h3>

              </div>

              <p className="mt-3 text-xs leading-6 text-emerald-800">
                Always verify recruitment communications.
                Never share passwords, OTPs or sensitive
                banking information with recruiters.
              </p>

            </div>

          </aside>

        </div>

      </div>

    </div>
  );
}
