"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  CalendarDays,
  GraduationCap,
} from "lucide-react";

import EventCard from "@/components/public/events/EventCard";
import type { EventType, HealthcareEvent } from "@/types/event";

type EventFilter = "ALL" | EventType;

const filters: {
  label: string;
  value: EventFilter;
}[] = [
  {
    label: "All Events",
    value: "ALL",
  },
  {
    label: "Conferences",
    value: "CONFERENCE",
  },
  {
    label: "Courses",
    value: "COURSE",
  },
  {
    label: "Webinars",
    value: "WEBINAR",
  },
  {
    label: "Workshops",
    value: "WORKSHOP",
  },
];

export default function UpcomingEvents({
  events = [],
  courses = [],
  loading = false,
}: {
  events?: HealthcareEvent[];
  courses?: Array<Record<string, unknown>>;
  loading?: boolean;
}) {
  const [activeFilter, setActiveFilter] =
    useState<EventFilter>("ALL");

  const filteredEvents = events.filter(
    (event) =>
      activeFilter === "ALL" || event.category === activeFilter
  );

  return (
    <section className="bg-brand-background py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mx-auto max-w-3xl text-center">

          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold text-brand-secondary">

            <GraduationCap size={17} />

            LEARN. CONNECT. GROW.

          </div>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">

            Upcoming{" "}

            <span className="text-brand-secondary">
              Events & Courses
            </span>

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

            Stay ahead in your healthcare career.
            Discover professional conferences,
            medical workshops, certification courses
            and expert-led webinars.

          </p>

        </div>

        {/* Category Filters */}

        <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">

          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() =>
                setActiveFilter(filter.value)
              }
              aria-pressed={
                activeFilter === filter.value
              }
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                activeFilter === filter.value
                  ? "border-brand-primary bg-brand-primary text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-brand-primary"
              }`}
            >

              {filter.label}

            </button>
          ))}

        </div>

        {/* Events Grid */}

        <div className="mt-10">

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}

            </div>

          ) : (

            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

              <CalendarDays
                size={40}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 text-lg font-bold text-brand-dark">
                No Upcoming Events
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Check back later for new events
                and learning opportunities.
              </p>

              <button
                type="button"
                onClick={() => setActiveFilter("ALL")}
                className="mt-5 rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
              >
                View All Events
              </button>

            </div>

          )}

        </div>

        {/* Featured Courses Strip */}
        {courses.length > 0 && (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-brand-dark">
                  Featured Continuing Education Courses
                </h3>
                <p className="text-xs text-slate-500">
                  Self-paced and instructor-led courses across clinical
                  specialties.
                </p>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-secondary hover:underline"
              >
                Browse All Courses
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {courses.map((c) => (
                <Link
                  key={String(c.id)}
                  href={`/courses/${String(c.id)}`}
                  className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300"
                >
                  <span className="text-[11px] font-semibold text-brand-secondary">
                    {String(c.category)}
                  </span>
                  <h4 className="mt-1 line-clamp-2 font-semibold text-brand-dark">
                    {String(c.title)}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {String(c.instructorName)} · {String(c.duration)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <p className="text-sm text-slate-500">

            Keep learning and take the next step
            in your professional development.

          </p>

          <Link
            href="/events"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Explore All Events & Courses

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

    </section>
  );
}