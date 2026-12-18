import Link from "next/link";

import {
  Building2,
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  Wallet,
  Clock3,
  CalendarDays,
  UsersRound,
  ChevronRight,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  ClipboardList,
  HeartPulse,
  ArrowLeft,
  Monitor,
} from "lucide-react";

import JobActions from "@/components/public/jobs/JobActions";

import type { DetailedJob } from "@/types/jobDetails";

interface JobDetailsProps {
  job: DetailedJob;
}

const jobTypeLabels = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  LOCUM: "Locum",
};

const workModeLabels = {
  ON_SITE: "On-site",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
};

function formatDate(value: string) {
  const parsed = value ? new Date(value) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) {
    return "Recently posted";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function formatSalaryRange(min?: number | null, max?: number | null, currency?: string) {
  const safeMin = typeof min === "number" && Number.isFinite(min) ? min : 0;
  const safeMax = typeof max === "number" && Number.isFinite(max) ? max : 0;
  if (safeMin <= 0 && safeMax <= 0) {
    return "Competitive / Not disclosed";
  }
  let formatter: Intl.NumberFormat;
  try {
    formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 0,
    });
  } catch {
    formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });
  }
  if (safeMin > 0 && safeMax > 0 && safeMax !== safeMin) {
    return `${formatter.format(safeMin)} – ${formatter.format(safeMax)}`;
  }
  return formatter.format(safeMax || safeMin);
}

export default function JobDetails({
  job,
}: JobDetailsProps) {
  const { details } = job;

  const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.currency);

  const overviewItems = [
    {
      icon: MapPin,
      label: "Location",
      value: job.location || "Location TBA",
    },
    {
      icon: BriefcaseBusiness,
      label: "Employment Type",
      value: jobTypeLabels[job.jobType] || job.jobType || "Full Time",
    },
    {
      icon: Wallet,
      label: "Monthly Salary",
      value: salary,
    },
    {
      icon: Clock3,
      label: "Experience",
      value: job.experience || "Open",
    },
    {
      icon: Monitor,
      label: "Work Mode",
      value: workModeLabels[job.workMode] || job.workMode || "On-site",
    },
    {
      icon: UsersRound,
      label: "Vacancies",
      value: details?.vacancies ?? 1,
    },
  ];

  const contentSections = [
    {
      title: "Key Responsibilities",
      icon: ClipboardList,
      items: details.responsibilities,
    },
    {
      title: "Required Qualifications",
      icon: GraduationCap,
      items: details.qualifications,
    },
    {
      title: "Professional Certifications",
      icon: ShieldCheck,
      items: details.certifications,
    },
    {
      title: "Employee Benefits",
      icon: HeartPulse,
      items: details.benefits,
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
            href="/jobs"
            className="hover:text-brand-primary"
          >
            Jobs
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-brand-dark">
            {job.title}
          </span>

        </div>

      </div>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

        {/* Back Button */}

        <Link
          href="/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </Link>

        {/* Job Header */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-brand-primary">

              <Building2 size={38} strokeWidth={1.5} />

            </div>

            <div className="flex-1">

              <div className="flex flex-wrap gap-2">

                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  {job.specialty}
                </span>

                {job.isFeatured && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Featured Job
                  </span>
                )}

              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
                {job.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2">

                <span className="font-medium text-slate-600">
                  {job.employerName}
                </span>

                {job.isVerified && (
                  <BadgeCheck
                    size={19}
                    className="text-emerald-600"
                    aria-label="Verified employer"
                  />
                )}

              </div>

              <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-500">

                <span className="flex items-center gap-2">
                  <MapPin size={17} />
                  {job.location}
                </span>

                <span className="flex items-center gap-2">
                  <CalendarDays size={17} />
                  Posted {formatDate(job.postedAt)}
                </span>

              </div>

            </div>

          </div>

          <p className="mt-5 text-xs text-slate-400">
            Demonstration job listing. Details are illustrative.
          </p>

        </div>

        {/* Main Content */}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">

          {/* Left Column */}

          <div className="space-y-6">

            {/* Job Overview */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                Job Overview
              </h2>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">

                {overviewItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3"
                    >

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">

                        <Icon size={21} />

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

            {/* Job Description */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                Job Description
              </h2>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                {details.description}
              </p>

              <div className="mt-5 rounded-xl bg-slate-50 p-4">

                <p className="text-xs text-slate-500">
                  Department
                </p>

                <p className="mt-1 font-semibold text-brand-dark">
                  {details.department}
                </p>

              </div>

            </section>

            {/* Responsibilities, Qualifications and Benefits */}

            {contentSections.map((section) => {
              const Icon = section.icon;

              return (
                <section
                  key={section.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
                >

                  <div className="flex items-center gap-3">

                    <Icon
                      size={23}
                      className="text-brand-secondary"
                    />

                    <h2 className="text-xl font-bold text-brand-dark">
                      {section.title}
                    </h2>

                  </div>

                  <ul className="mt-5 space-y-4">

                    {section.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                      >

                        <CheckCircle2
                          size={17}
                          className="mt-1 shrink-0 text-emerald-600"
                        />

                        {item}

                      </li>
                    ))}

                  </ul>

                </section>
              );
            })}

            {/* Skills */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">

              <h2 className="text-xl font-bold text-brand-dark">
                Required Skills
              </h2>

              <div className="mt-5 flex flex-wrap gap-3">

                {details.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800"
                  >
                    {skill}
                  </span>
                ))}

              </div>

            </section>

          </div>

          {/* Right Sidebar */}

          <aside className="space-y-6 lg:sticky lg:top-24">

            {/* Application Card */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <p className="text-sm text-slate-500">
                Monthly Salary
              </p>

              <h2 className="mt-2 text-2xl font-bold text-brand-primary">
                {salary}
              </h2>

              <div className="my-6 border-t border-slate-100" />

              <JobActions
                jobId={job.id}
                jobTitle={job.title}
              />

              <div className="mt-6 rounded-xl bg-amber-50 p-4">

                <div className="flex items-center gap-2 text-amber-800">

                  <CalendarDays size={18} />

                  <span className="text-xs font-semibold">
                    Application Deadline
                  </span>

                </div>

                <p className="mt-2 text-sm font-bold text-amber-900">
                  {formatDate(details.applicationDeadline)}
                </p>

              </div>

            </div>

            {/* Employer Information */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <h2 className="text-lg font-bold text-brand-dark">
                About the Employer
              </h2>

              <div className="mt-5 flex items-center gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-primary">

                  <Building2 size={25} />

                </div>

                <div>

                  <p className="font-semibold text-brand-dark">
                    {job.employerName}
                  </p>

                  {job.isVerified && (
                    <span className="mt-1 flex items-center gap-1 text-xs text-emerald-700">

                      <BadgeCheck size={14} />

                      Verified Employer

                    </span>
                  )}

                </div>

              </div>

              <p className="mt-4 text-sm leading-7 text-slate-500">
                {details.employerDescription}
              </p>

              <Link
                href="/employers"
                className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
              >
                Explore Employers
                <ChevronRight size={17} />
              </Link>

            </div>

            {/* Safety Notice */}

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">

              <div className="flex items-center gap-2">

                <ShieldCheck
                  size={23}
                  className="text-emerald-700"
                />

                <h3 className="text-sm font-bold text-emerald-900">
                  Safe Job Search
                </h3>

              </div>

              <p className="mt-3 text-xs leading-6 text-emerald-800">
                Never share passwords, OTPs or sensitive
                banking information with recruiters.
                Be cautious of requests for recruitment fees.
              </p>

            </div>

          </aside>

        </div>

      </div>

    </div>
  );
}