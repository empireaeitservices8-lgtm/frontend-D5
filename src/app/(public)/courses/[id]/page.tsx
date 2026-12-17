"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Clock3,
  GraduationCap,
  Loader2,
  UserCheck,
} from "lucide-react";
import { publicService } from "@/services/publicService";

export default function PublicCourseDetailsPage() {
  const params = useParams<{ id: string }>();
  const [course, setCourse] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicService
      .getCourseById(params.id)
      .then(setCourse)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Course not found.")
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading course details...
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-dark">Course Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          href="/courses"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          Back to Courses
        </Link>
      </div>
    );
  }

  const price = Number(course.price || 0);
  const currency = String(course.currency || "INR");

  return (
    <div className="bg-[#f8fafc] py-12">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
        >
          <ArrowLeft size={16} />
          All Courses
        </Link>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
              {String(course.category)}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              {String(course.mode)}
            </span>
            {Boolean(course.certificateProvided) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800">
                <Award size={13} />
                Certificate on Completion
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold text-brand-dark">
            {String(course.title)}
          </h1>

          <div className="mt-4 flex flex-wrap gap-6 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <UserCheck size={16} className="text-brand-secondary" />
              Instructor: {String(course.instructorName)}
            </span>
            <span className="flex items-center gap-2">
              <Clock3 size={16} className="text-brand-secondary" />
              Duration: {String(course.duration)}
            </span>
            <span className="flex items-center gap-2">
              <GraduationCap size={16} className="text-brand-secondary" />
              {Number(course.enrolledCount || 0)} enrolled
            </span>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="text-lg font-semibold text-brand-dark">
              About This Course
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
              {String(course.description)}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-6">
            <div>
              <p className="text-xs font-medium text-emerald-800">Course Fee</p>
              <p className="text-2xl font-bold text-brand-primary">
                {price === 0
                  ? "Free"
                  : `${currency} ${price.toLocaleString("en-IN")}`}
              </p>
            </div>
            <Link
              href={`/login?redirect=${encodeURIComponent("/job-seeker/events")}`}
              className="rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
            >
              Enroll via Job Seeker Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

