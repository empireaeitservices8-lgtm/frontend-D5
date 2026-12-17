"use client";

import { useEffect, useState } from "react";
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
  Bell,
  MessageSquare,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import {
  dashboardService,
  type JobSeekerOverviewData,
} from "@/services/dashboardService";
import StatCard from "@/components/dashboard/common/StatCard";

import type { DashboardStat } from "@/types/dashboard";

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
    title: "Events & Courses",
    description: "Develop your healthcare skills",
    icon: GraduationCap,
    href: "/job-seeker/events",
  },
];

export default function JobSeekerOverview() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<JobSeekerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await dashboardService.getJobSeekerOverview();
        if (active) setOverview(data);
      } catch {
        // Fallback to auth context name if overview temporarily unavailable
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const firstName =
    overview?.firstName ||
    user?.fullName.trim().split(/\s+/)[0] ||
    "Professional";

  const stats: DashboardStat[] = [
    {
      label: "Total Applications",
      value: loading ? "…" : overview?.stats.totalApplications ?? 0,
      description: `${overview?.stats.underReviewApplications ?? 0} under review · ${overview?.stats.shortlistedApplications ?? 0} shortlisted`,
      icon: ClipboardList,
      color: "emerald",
      href: "/job-seeker/applications",
    },
    {
      label: "Saved Jobs",
      value: loading ? "…" : overview?.stats.savedJobsCount ?? 0,
      description: "Your bookmarked opportunities",
      icon: Bookmark,
      color: "blue",
      href: "/job-seeker/saved-jobs",
    },
    {
      label: "Upcoming Interviews",
      value: loading ? "…" : overview?.stats.upcomingInterviews ?? 0,
      description: `${overview?.stats.upcomingEventsCount ?? 0} upcoming registered events`,
      icon: CalendarDays,
      color: "amber",
      href: "/job-seeker/applications",
    },
    {
      label: "Job Invitations",
      value: loading ? "…" : overview?.stats.pendingInvitationsCount ?? 0,
      description: `${overview?.stats.unreadMessagesCount ?? 0} unread messages`,
      icon: Mail,
      color: "purple",
      href: "/job-seeker/invitations",
    },
  ];

  const completion = overview?.profileCompletion ?? 0;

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
            Discover healthcare opportunities, strengthen your professional
            profile and track your recruitment progress.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/job-seeker/jobs"
              className="inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
            >
              Explore Jobs
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/job-seeker/messages"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <MessageSquare size={17} />
              Messages ({overview?.stats.unreadMessagesCount ?? 0})
            </Link>
          </div>
        </div>
      </section>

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
                  Live healthcare openings matching your workspace.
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

            {overview && overview.recommendedJobs.length > 0 ? (
              <div className="mt-6 divide-y divide-slate-100">
                {overview.recommendedJobs.map((job) => (
                  <article
                    key={job.id}
                    className="flex flex-wrap items-center gap-4 py-5 first:pt-0 last:pb-0"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                      <Building2 size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/job-seeker/jobs/${job.id}`}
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
                      href={`/job-seeker/jobs/${job.id}`}
                      className="rounded-lg border border-emerald-200 px-3 py-2.5 text-xs font-semibold text-brand-secondary hover:bg-emerald-50"
                    >
                      View Job
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                {loading
                  ? "Loading recommended jobs..."
                  : "No published jobs available right now. Check back soon."}
              </div>
            )}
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

            {overview && overview.recentApplications.length > 0 ? (
              <div className="mt-6 divide-y divide-slate-100">
                {overview.recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-brand-dark">
                        {app.jobTitle}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {app.employerName} · {app.location}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {app.status.replaceAll("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <ClipboardList
                  size={36}
                  strokeWidth={1.5}
                  className="mx-auto text-slate-300"
                />
                <h3 className="mt-4 text-sm font-semibold text-brand-dark">
                  No applications submitted yet
                </h3>
                <p className="mx-auto mt-2 max-w-xs px-4 text-xs leading-6 text-slate-500">
                  Explore available healthcare jobs and submit your first
                  application.
                </p>
              </div>
            )}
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

              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {completion}% Complete
              </span>
            </div>

            <h2 className="mt-5 text-lg font-semibold text-brand-dark">
              Profile Completion
            </h2>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-secondary transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-6 text-slate-500">
              A complete professional profile helps employers evaluate your
              qualifications and credentials faster.
            </p>

            <Link
              href="/job-seeker/profile"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-xs font-semibold text-white hover:bg-brand-secondary"
            >
              Complete Profile
              <ArrowRight size={16} />
            </Link>
          </section>

          {/* Credential Verification */}
          <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
            <div className="flex items-center justify-between">
              <ShieldCheck size={30} className="text-brand-secondary" />
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-primary">
                {overview?.verificationStatus || "PENDING"}
              </span>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-brand-dark">
              Credential Verification
            </h2>

            <p className="mt-3 text-xs leading-7 text-slate-600">
              Submit your professional qualifications and registration
              documents for verification.
            </p>

            <Link
              href="/job-seeker/verification"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-brand-secondary hover:underline"
            >
              Manage Verification
              <ArrowUpRight size={16} />
            </Link>
          </section>

          {/* Recent Notifications */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-brand-dark">
                Recent Notifications
              </h2>
              <Link
                href="/job-seeker/notifications"
                className="text-xs font-semibold text-brand-secondary hover:underline"
              >
                View All
              </Link>
            </div>

            {overview && overview.recentNotifications.length > 0 ? (
              <div className="mt-4 space-y-3">
                {overview.recentNotifications.slice(0, 3).map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                  >
                    <p className="font-semibold text-brand-dark">{n.title}</p>
                    <p className="mt-1 text-slate-500">{n.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Bell size={15} />
                No recent notifications
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* Quick Actions */}
      <section>
        <h2 className="text-xl font-semibold text-brand-dark">Quick Actions</h2>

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
