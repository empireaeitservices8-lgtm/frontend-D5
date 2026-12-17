
"use client";

import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Bookmark,
  CalendarDays,
  Mail,
  UserRound,
  ShieldCheck,
  FileText,
  BriefcaseBusiness,
  Building2,
  MapPin,
  HeartPulse,
  GraduationCap,
  Info,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { featuredJobs } from "@/constants/featuredJobs";
import StatCard from "@/components/dashboard/common/StatCard";

import type { DashboardStat } from "@/types/dashboard";

const stats: DashboardStat[] = [
  {
    label: "Total Applications",
    value: "—",
    description: "Track your submitted applications",
    icon: ClipboardList,
    color: "emerald",
    href: "/job-seeker/applications",
  },
  {
    label: "Saved Jobs",
    value: "—",
    description: "Your bookmarked opportunities",
    icon: Bookmark,
    color: "blue",
    href: "/job-seeker/saved-jobs",
  },
  {
    label: "Interviews",
    value: "—",
    description: "Upcoming interview opportunities",
    icon: CalendarDays,
    color: "amber",
    href: "/job-seeker/applications",
  },
  {
    label: "Job Invitations",
    value: "—",
    description: "Invitations from employers",
    icon: Mail,
    color: "purple",
    href: "/job-seeker/invitations",
  },
];

const quickActions = [
  {
    title: "Update Profile",
    description: "Manage your professional details",
    icon: UserRound,
    href: "/job-seeker/profile",
  },
  {
    title: "Upload Resume",
    description: "Manage your latest resume",
    icon: FileText,
    href: "/job-seeker/resume",
  },
  {
    title: "Verify Credentials",
    description: "Submit professional qualifications",
    icon: ShieldCheck,
    href: "/job-seeker/verification",
  },
  {
    title: "Explore Courses",
    description: "Develop your healthcare skills",
    icon: GraduationCap,
    href: "/job-seeker/events",
  },
];

export default function JobSeekerOverview() {
  const { user } = useAuth();

  const firstName =
    user?.fullName.trim().split(/\s+/)[0] ||
    "Professional";

  const recommendedJobs = featuredJobs.slice(0, 4);

  return (
    <div className="space-y-7">
      {/* Welcome Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-7 text-white sm:p-10">
        <HeartPulse
          size={260}
          strokeWidth={0.7}
          className="pointer-events-none absolute -bottom-20 -right-8 rotate-12 text-white/10"
        />

        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-emerald-200">
            YOUR CAREER WORKSPACE
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back, {firstName}!
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50">
            Discover healthcare opportunities, strengthen
            your professional profile and take the next
            step in your career.
          </p>

          <Link
            href="/job-seeker/jobs"
            className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
          >
            Explore Jobs
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Integration Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-500">
        <Info
          size={18}
          className="mt-0.5 shrink-0 text-brand-secondary"
        />

        Dashboard statistics and personalised recommendations
        will be available after backend integration.
      </div>

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </section>

      {/* Main Content */}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {/* Recommended Jobs */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">
                  Recommended Jobs
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  Explore sample healthcare opportunities.
                </p>
              </div>

              <Link
                href="/job-seeker/jobs"
                className="flex shrink-0 items-center gap-2 text-xs font-semibold text-brand-secondary hover:underline"
              >
                View All
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="mt-6 divide-y divide-slate-100">
              {recommendedJobs.map((job) => (
                <article
                  key={job.id}
                  className="flex flex-wrap items-center gap-4 py-5 first:pt-0 last:pb-0"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                    <Building2 size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/jobs/${job.id}`}
                      className="text-sm font-semibold text-brand-dark hover:text-brand-secondary"
                    >
                      {job.title}
                    </Link>

                    <p className="mt-1 text-xs text-slate-500">
                      {job.employerName}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {job.location}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <BriefcaseBusiness size={14} />
                        {job.jobType.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/jobs/${job.id}`}
                    className="rounded-lg border border-emerald-200 px-3 py-2.5 text-xs font-semibold text-brand-secondary hover:bg-emerald-50"
                  >
                    View Job
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* Recent Applications */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">
                  Recent Applications
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  Monitor your recruitment progress.
                </p>
              </div>

              <Link
                href="/job-seeker/applications"
                className="flex items-center gap-2 text-xs font-semibold text-brand-secondary hover:underline"
              >
                View All
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <ClipboardList
                size={36}
                strokeWidth={1.5}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-sm font-semibold text-brand-dark">
                Application data unavailable
              </h3>

              <p className="mx-auto mt-2 max-w-xs px-4 text-xs leading-6 text-slate-500">
                Your application history will appear here
                when the application service is connected.
              </p>
            </div>
          </section>
        </div>

        {/* Right Sidebar */}

        <aside className="space-y-6">
          {/* Profile Completion */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                <UserRound size={23} />
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-medium text-slate-500">
                Not Calculated
              </span>
            </div>

            <h2 className="mt-5 text-lg font-semibold text-brand-dark">
              Profile Completion
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              A complete professional profile helps
              employers understand your qualifications,
              experience and skills.
            </p>

            <div className="mt-5 space-y-3">
              {[
                "Personal Information",
                "Education & Qualifications",
                "Work Experience",
                "Professional Skills",
                "Resume & Credentials",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-xs text-slate-600"
                >
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" />
                  {item}
                </div>
              ))}
            </div>

            <Link
              href="/job-seeker/profile"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-xs font-semibold text-white hover:bg-brand-secondary"
            >
              Complete Profile
              <ArrowRight size={16} />
            </Link>
          </section>

          {/* Verification */}

          <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
            <ShieldCheck
              size={30}
              className="text-brand-secondary"
            />

            <h2 className="mt-4 text-lg font-semibold text-brand-dark">
              Credential Verification
            </h2>

            <p className="mt-3 text-xs leading-7 text-slate-600">
              Submit your professional qualifications
              and relevant registration documents
              for review.
            </p>

            <Link
              href="/job-seeker/verification"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-brand-secondary hover:underline"
            >
              Manage Verification
              <ArrowUpRight size={16} />
            </Link>
          </section>
        </aside>
      </div>

      {/* Quick Actions */}

      <section>
        <h2 className="text-xl font-semibold text-brand-dark">
          Quick Actions
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-300 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                    <Icon size={22} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-400 group-hover:text-brand-secondary"
                  />
                </div>

                <h3 className="mt-5 text-sm font-semibold text-brand-dark">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
