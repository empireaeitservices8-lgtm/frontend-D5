import { notFound } from "next/navigation";
import Link from "next/link";

import {
  ClipboardList,
  Bookmark,
  CalendarDays,
  Mail,
  ArrowRight,
} from "lucide-react";

import StatCard from "@/components/dashboard/common/StatCard";
import JobCard from "@/components/public/jobs/JobCard";

import { featuredJobs } from "@/constants/featuredJobs";

import type { DashboardStat } from "@/types/dashboard";

const previewStats: DashboardStat[] = [
  {
    label: "Total Applications",
    value: 8,
    description: "Sample applications",
    icon: ClipboardList,
    color: "emerald",
  },
  {
    label: "Saved Jobs",
    value: 12,
    description: "Sample saved jobs",
    icon: Bookmark,
    color: "blue",
  },
  {
    label: "Interviews",
    value: 2,
    description: "Sample interviews",
    icon: CalendarDays,
    color: "amber",
  },
  {
    label: "Job Invitations",
    value: 3,
    description: "Sample invitations",
    icon: Mail,
    color: "purple",
  },
];

export default function JobSeekerPreviewPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f6f8f7] p-5 lg:p-10">
      <div className="mx-auto max-w-7xl space-y-7">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Development preview only. All statistics are fictional.
          This page does not provide authenticated dashboard access.
        </div>

        <section className="rounded-3xl bg-brand-primary p-10 text-white">
          <p className="text-xs tracking-widest text-emerald-200">
            YOUR CAREER WORKSPACE
          </p>

          <h1 className="mt-4 text-4xl font-semibold">
            Welcome back, Alex!
          </h1>

          <p className="mt-4 text-sm text-emerald-100">
            Discover your next healthcare opportunity.
          </p>

          <Link
            href="/jobs"
            className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-primary"
          >
            Explore Jobs
            <ArrowRight size={18} />
          </Link>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {previewStats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>

        <section>
          <h2 className="text-2xl font-semibold text-brand-dark">
            Recommended Jobs
          </h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredJobs.slice(0, 3).map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}