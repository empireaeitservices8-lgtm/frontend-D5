
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SafeImage from "@/components/common/SafeImage";

import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  Clock,
  CalendarDays,
  Users,
  Wallet,
  GraduationCap,
  Award,
  CheckCircle2,
  HeartPulse,
  Globe,
  AlertCircle,
  RefreshCw,
  Bookmark,
  Send,
  Stethoscope,
} from "lucide-react";

import {
  useJobSeekerJobDetails,
} from "@/hooks/useJobSeekerJobDetails";
import { applicationService } from "@/services/applicationService";
import { savedJobService } from "@/services/savedJobService";
import ApplyJobModal from "@/components/dashboard/job-seeker/jobs/ApplyJobModal";
import type { ApplyJobPayload } from "@/types/jobApplication";

import {
  formatJobSalary,
  formatJobDate,
  jobTypeLabels,
  workModeLabels,
} from "@/lib/jobFormatters";

import type {
  ReactNode,
} from "react";

// ==========================================
// REUSABLE SECTION
// ==========================================

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">

      <div className="mb-5 flex items-center gap-3">

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          {icon}
        </div>

        <h2 className="text-lg font-semibold text-slate-900">
          {title}
        </h2>

      </div>

      {children}

    </section>
  );
}

// ==========================================
// INFORMATION ITEM
// ==========================================

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-start gap-3">

      <div className="mt-0.5 text-emerald-700">
        {icon}
      </div>

      <div>

        <p className="text-xs text-slate-500">
          {label}
        </p>

        <p className="mt-1 text-sm font-medium text-slate-800">
          {value}
        </p>

      </div>

    </div>
  );
}

// ==========================================
// LIST COMPONENT
// ==========================================

function DetailList({
  items,
}: {
  items: string[];
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Not specified by the employer.
      </p>
    );
  }

  return (
    <ul className="space-y-3">

      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex items-start gap-3 text-sm leading-7 text-slate-600"
        >

          <CheckCircle2
            size={17}
            className="mt-1 shrink-0 text-emerald-600"
          />

          <span>{item}</span>

        </li>
      ))}

    </ul>
  );
}

// ==========================================
// LOADING SKELETON
// ==========================================

function JobDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-6">

      <div className="h-5 w-32 rounded bg-slate-200" />

      <div className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="flex gap-4">

          <div className="h-20 w-20 rounded-xl bg-slate-200" />

          <div className="flex-1 space-y-4">

            <div className="h-7 w-3/4 rounded bg-slate-200" />

            <div className="h-5 w-1/2 rounded bg-slate-100" />

            <div className="h-4 w-1/3 rounded bg-slate-100" />

          </div>

        </div>

      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">

        <div className="space-y-6">

          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
            >

              <div className="h-6 w-1/3 rounded bg-slate-200" />

              <div className="h-4 w-full rounded bg-slate-100" />

              <div className="h-4 w-5/6 rounded bg-slate-100" />

              <div className="h-4 w-2/3 rounded bg-slate-100" />

            </div>
          ))}

        </div>

        <div className="h-80 rounded-xl border border-slate-200 bg-white p-6" />

      </div>

    </div>
  );
}

// ==========================================
// JOB DETAILS PAGE
// ==========================================

export default function JobDetailsPage() {

  const params = useParams<{ id: string }>();

  const jobId = params.id;

  const {
    job,
    loading,
    error,
    refresh,
  } = useJobSeekerJobDetails(jobId);

  const [isApplied, setIsApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [actionBanner, setActionBanner] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!jobId) return;
    let active = true;
    (async () => {
      try {
        const [appliedIds, savedIds] = await Promise.all([
          applicationService.getAppliedJobIds(),
          savedJobService.getSavedJobIds(),
        ]);
        if (!active) return;
        setIsApplied(appliedIds.includes(jobId));
        setIsSaved(savedIds.includes(jobId));
        if (
          !appliedIds.includes(jobId) &&
          new URLSearchParams(window.location.search).get("apply") === "1"
        ) {
          setApplyModalOpen(true);
        }
      } catch {
        // Ignore non-fatal status check errors
      }
    })();
    return () => {
      active = false;
    };
  }, [jobId]);

  async function handleToggleSave() {
    if (!job || savingBookmark) return;
    setSavingBookmark(true);
    setActionError("");
    setActionBanner("");
    try {
      if (isSaved) {
        await savedJobService.removeSavedJob(job.id);
        setIsSaved(false);
        setActionBanner("Job removed from saved jobs.");
      } else {
        await savedJobService.saveJob(job.id);
        setIsSaved(true);
        setActionBanner("Job saved to your bookmarks.");
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to update saved status."
      );
    } finally {
      setSavingBookmark(false);
    }
  }

  async function handleApplySubmit(payload: ApplyJobPayload) {
    await applicationService.applyForJob(payload);
    setIsApplied(true);
    setActionError("");
    setActionBanner(
      "Application submitted successfully! Track it under My Applications."
    );
  }

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return <JobDetailsSkeleton />;
  }

  // ========================================
  // ERROR OR JOB UNAVAILABLE
  // ========================================

  if (error || !job) {
    return (
      <div className="space-y-6">

        <Link
          href="/job-seeker/jobs"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Find Jobs
        </Link>

        <div
          role="alert"
          className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center"
        >

          <AlertCircle
            size={48}
            className="mx-auto text-red-500"
          />

          <h1 className="mt-4 text-xl font-semibold text-slate-900">
            Job Unavailable
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {error ?? "This job is no longer available."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">

            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <Link
              href="/job-seeker/jobs"
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Browse Jobs
            </Link>

          </div>

        </div>

      </div>
    );
  }

  // Only allow HTTP/HTTPS employer website links.

  const employerWebsite =
    /^https?:\/\//i.test(job.employer.website)
      ? job.employer.website
      : null;

  // ========================================
  // PAGE CONTENT
  // ========================================

  return (
    <div className="min-h-screen space-y-6">

      {/* Back Navigation */}

      <Link
        href="/job-seeker/jobs"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft size={18} />
        Back to Find Jobs
      </Link>

      {/* Job Header */}

      <section className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="flex flex-wrap items-start gap-5">

          {/* Employer Logo */}

          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-100 bg-emerald-50">

            {job.employerLogo ? (

              <SafeImage
                src={job.employerLogo}
                alt={job.employerName}
                fill
                sizes="80px"
                className="object-contain"
                fallback={
                  <Building2
                    size={36}
                    className="text-emerald-700"
                  />
                }
              />

            ) : (

              <Building2
                size={36}
                className="text-emerald-700"
              />

            )}

          </div>

          {/* Job Information */}

          <div className="min-w-0 flex-1">

            <div className="mb-2 flex flex-wrap gap-2">

              {job.isUrgent && (
                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                  Urgent Hiring
                </span>
              )}

              {job.isFeatured && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                  Featured Job
                </span>
              )}

            </div>

            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              {job.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-slate-600">

              <span className="font-medium">
                {job.employerName}
              </span>

              {job.isVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">

                  <BadgeCheck size={18} />

                  Verified Employer

                </span>
              )}

            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">

              <span className="flex items-center gap-1.5">
                <MapPin size={16} />
                {job.location}
              </span>

              <span className="flex items-center gap-1.5">
                <Clock size={16} />
                Posted {formatJobDate(job.postedAt)}
              </span>

            </div>

            <div className="mt-4 flex flex-wrap gap-2">

              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                {job.specialty}
              </span>

              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                {jobTypeLabels[job.jobType] || job.jobType || "Full Time"}
              </span>

              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                {workModeLabels[job.workMode] || job.workMode || "On-site"}
              </span>

            </div>

          </div>

        </div>

      </section>

      {/* Main Layout */}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">

        {/* Left Column */}

        <div className="min-w-0 space-y-6">

          {/* Job Description */}

          <Section
            title="Job Description"
            icon={<BriefcaseBusiness size={21} />}
          >

            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
              {job.description}
            </p>

          </Section>

          {/* Responsibilities */}

          <Section
            title="Key Responsibilities"
            icon={<Stethoscope size={21} />}
          >

            <DetailList
              items={job.responsibilities}
            />

          </Section>

          {/* Qualifications */}

          <Section
            title="Qualifications"
            icon={<GraduationCap size={21} />}
          >

            {job.qualificationDetails.length > 0 ? (

              <div className="space-y-3">

                {job.qualificationDetails.map(
                  (item) => (

                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
                    >

                      <span className="text-sm text-slate-700">
                        {item.qualification}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.isRequired
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.isRequired
                          ? "Required"
                          : "Preferred"}
                      </span>

                    </div>

                  )
                )}

              </div>

            ) : (

              <DetailList
                items={job.qualifications}
              />

            )}

          </Section>

          {/* Certifications */}

          <Section
            title="Certifications & Licenses"
            icon={<Award size={21} />}
          >

            {job.certificationDetails.length > 0 ? (

              <div className="space-y-3">

                {job.certificationDetails.map(
                  (item) => (

                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 p-3"
                    >

                      <span className="text-sm text-slate-700">
                        {item.name}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.isRequired
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.isRequired
                          ? "Required"
                          : "Preferred"}
                      </span>

                    </div>

                  )
                )}

              </div>

            ) : (

              <DetailList
                items={job.certifications}
              />

            )}

          </Section>

          {/* Skills */}

          <Section
            title="Required Skills"
            icon={<CheckCircle2 size={21} />}
          >

            {job.skillDetails.length > 0 ? (

              <div className="flex flex-wrap gap-2">

                {job.skillDetails.map(
                  (skill) => (

                    <span
                      key={skill.id}
                      className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
                    >
                      {skill.name}

                      {!skill.isRequired && (
                        <span className="ml-1 text-xs text-emerald-600">
                          (Preferred)
                        </span>
                      )}

                    </span>

                  )
                )}

              </div>

            ) : (

              <DetailList items={job.skills} />

            )}

          </Section>

          {/* Benefits */}

          <Section
            title="Benefits & Perks"
            icon={<HeartPulse size={21} />}
          >

            <DetailList items={job.benefits} />

          </Section>

          {/* Employer Information */}

          <Section
            title="About the Employer"
            icon={<Building2 size={21} />}
          >

            <div className="flex items-center gap-3">

              <h3 className="font-semibold text-slate-900">
                {job.employer.name}
              </h3>

              {job.employer.isVerified && (
                <BadgeCheck
                  size={19}
                  className="text-emerald-600"
                />
              )}

            </div>

            <p className="mt-1 text-sm text-slate-500">
              {job.employer.organizationType}
            </p>

            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">

              {job.employerDescription ||
                "No organization description has been provided."}

            </p>

            {employerWebsite && (

              <a
                href={employerWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline"
              >

                <Globe size={17} />

                Visit Employer Website

                <ArrowUpRight size={15} />

              </a>

            )}

          </Section>

        </div>

        {/* Right Column */}

        <aside className="space-y-6">

          {/* Application Card */}

          <div className="rounded-xl border border-slate-200 bg-white p-5">

            <p className="text-sm text-slate-500">
              Offered Salary
            </p>

            <p className="mt-2 text-xl font-bold text-emerald-700">
              {formatJobSalary(job)}
            </p>

            <div className="my-5 border-t border-slate-100" />

            <div className="space-y-3">

              <button
                type="button"
                disabled={!job.canApply || isApplied}
                onClick={() => setApplyModalOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {isApplied ? <CheckCircle2 size={17} /> : <Send size={17} />}

                {isApplied
                  ? "Already Applied"
                  : job.canApply
                    ? "Apply Now"
                    : "Applications Closed"}

              </button>

              <button
                type="button"
                disabled={savingBookmark}
                onClick={handleToggleSave}
                className={`flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition disabled:opacity-60 ${
                  isSaved
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-emerald-700 text-emerald-700 hover:bg-emerald-50"
                }`}
              >

                <Bookmark
                  size={17}
                  fill={isSaved ? "currentColor" : "none"}
                />

                {savingBookmark
                  ? "Updating..."
                  : isSaved
                    ? "Saved"
                    : "Save Job"}

              </button>

              {actionBanner && (
                <p className="rounded-lg bg-emerald-50 p-3 text-center text-xs font-medium text-emerald-800">
                  {actionBanner}
                </p>
              )}

              {actionError && (
                <p className="rounded-lg bg-red-50 p-3 text-center text-xs font-medium text-red-700">
                  {actionError}
                </p>
              )}

            </div>

            {applyModalOpen && (
              <ApplyJobModal
                job={{
                  id: job.id,
                  title: job.title,
                  employerName: job.employerName,
                  location: job.location,
                  jobType: job.jobType,
                  requiredCertifications: job.certificationDetails
                    .filter((c) => c.isRequired)
                    .map((c) => c.name),
                }}
                onClose={() => setApplyModalOpen(false)}
                onSubmit={handleApplySubmit}
              />
            )}

          </div>

          {/* Job Overview */}

          <Section
            title="Job Overview"
            icon={<BriefcaseBusiness size={20} />}
          >

            <div className="space-y-5">

              <InfoItem
                icon={<BriefcaseBusiness size={19} />}
                label="Employment Type"
                value={jobTypeLabels[job.jobType] || job.jobType || "Full Time"}
              />

              <InfoItem
                icon={<Building2 size={19} />}
                label="Work Mode"
                value={workModeLabels[job.workMode] || job.workMode || "On-site"}
              />

              <InfoItem
                icon={<Stethoscope size={19} />}
                label="Specialty"
                value={job.specialty}
              />

              <InfoItem
                icon={<Building2 size={19} />}
                label="Department"
                value={job.department || "Not specified"}
              />

              <InfoItem
                icon={<GraduationCap size={19} />}
                label="Experience"
                value={job.experience}
              />

              <InfoItem
                icon={<Users size={19} />}
                label="Available Vacancies"
                value={job.vacancies}
              />

              <InfoItem
                icon={<Wallet size={19} />}
                label="Salary"
                value={formatJobSalary(job)}
              />

              <InfoItem
                icon={<CalendarDays size={19} />}
                label="Date Posted"
                value={formatJobDate(job.postedAt)}
              />

              <InfoItem
                icon={<Clock size={19} />}
                label="Application Deadline"
                value={formatJobDate(
                  job.applicationDeadline
                )}
              />

              <InfoItem
                icon={<MapPin size={19} />}
                label="Location"
                value={job.location}
              />

            </div>

          </Section>

          {/* Workplace Address */}

          {job.address && (

            <Section
              title="Workplace Address"
              icon={<MapPin size={20} />}
            >

              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                {job.address}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {job.location}
              </p>

            </Section>

          )}

          {/* Safety Information */}

          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">

            <div className="flex items-center gap-2 font-semibold text-emerald-800">

              <BadgeCheck size={20} />

              Safe Job Search

            </div>

            <p className="mt-2 text-xs leading-6 text-emerald-800">
              Never share your banking passwords,
              OTPs or sensitive financial information
              with recruiters. Verify the employer
              before making any payments.
            </p>

          </div>

        </aside>

      </div>

    </div>
  );
}
