"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Search,
  Clock3,
  Award,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { publicService } from "@/services/publicService";

export default function PublicCoursesPage() {
  const [courses, setCourses] = useState<Array<Record<string, unknown>>>([]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await publicService.listCourses({
        search: search.trim() || undefined,
        mode: mode || undefined,
        freeOnly,
      });
      setCourses(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load courses.");
    } finally {
      setLoading(false);
    }
  }, [search, mode, freeOnly]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadCourses(), 0);
    return () => window.clearTimeout(id);
  }, [loadCourses]);

  return (
    <div className="min-h-[70vh] bg-[#f8fafc] py-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="rounded-3xl bg-[#064e3b] p-8 text-white sm:p-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
            Continuing Medical Education
          </span>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Healthcare Courses & Training
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100">
            Upskill with accredited healthcare courses taught by clinical
            specialists and educators.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 rounded-2xl bg-white p-3 text-slate-800">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-[220px]">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses or instructors..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              <option value="">All Modes</option>
              <option value="ONLINE">Online</option>
              <option value="OFFLINE">Offline</option>
              <option value="HYBRID">Hybrid</option>
            </select>
            <label className="flex items-center gap-2 px-3 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={(e) => setFreeOnly(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              Free Courses Only
            </label>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
            <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
            Loading courses...
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
            <GraduationCap size={40} className="mx-auto text-brand-secondary" />
            <h2 className="mt-4 text-xl font-semibold text-brand-dark">
              No published courses found
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              New healthcare courses will appear here once published.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => {
              const id = String(course.id);
              const price = Number(course.price || 0);
              const currency = String(course.currency || "INR");
              return (
                <article
                  key={id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
                        {String(course.category)}
                      </span>
                      <span className="text-slate-500">{String(course.mode)}</span>
                    </div>
                    <h2 className="mt-4 text-lg font-semibold text-brand-dark">
                      {String(course.title)}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Instructor: {String(course.instructorName)}
                    </p>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                      {String(course.description)}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock3 size={14} />
                        {String(course.duration)}
                      </span>
                      {Boolean(course.certificateProvided) && (
                        <span className="flex items-center gap-1 text-emerald-700">
                          <Award size={14} />
                          Certificate Included
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-sm font-bold text-emerald-700">
                      {price === 0
                        ? "Free"
                        : `${currency} ${price.toLocaleString("en-IN")}`}
                    </span>
                    <Link
                      href={`/courses/${id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                    >
                      View Course
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

