
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  Search,
  CalendarDays,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  SearchX,
  ArrowRight,
  GraduationCap,
  ChevronDown,
  X,
} from "lucide-react";

import EventCard from "@/components/public/events/EventCard";

import { publicService } from "@/services/publicService";
import PublicFetchBanner from "@/components/common/PublicFetchBanner";
import type { HealthcareEvent } from "@/types/event";

const categories = [
  { label: "All Events", value: "ALL" },
  { label: "Conferences", value: "CONFERENCE" },
  { label: "Workshops", value: "WORKSHOP" },
  { label: "Webinars", value: "WEBINAR" },
  { label: "Job Fairs", value: "JOB_FAIR" },
  { label: "Health Fairs", value: "HEALTH_FAIR" },
  { label: "Short Courses", value: "SHORT_COURSE" },
  { label: "Courses", value: "COURSE" },
];

const eventModes = [
  { label: "All Modes", value: "" },
  { label: "Online", value: "ONLINE" },
  { label: "Offline", value: "OFFLINE" },
  { label: "Hybrid", value: "HYBRID" },
];

const priceOptions = [
  { label: "All Events", value: "" },
  { label: "Free Events", value: "FREE" },
  { label: "Paid Events", value: "PAID" },
];

const sortOptions = [
  { label: "Upcoming First", value: "UPCOMING" },
  { label: "Price: Low to High", value: "PRICE_LOW" },
  { label: "Price: High to Low", value: "PRICE_HIGH" },
  { label: "Name: A to Z", value: "NAME_ASC" },
];

const defaultFilters = {
  search: "",
  location: "",
  category: "ALL",
  mode: "",
  price: "",
  certificateOnly: false,
  registrationOpenOnly: false,
};

const PAGE_SIZE = 8;

export default function EventsListing() {
  const [events, setEvents] = useState<HealthcareEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState(defaultFilters);
  const [sort, setSort] = useState("UPCOMING");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let active = true;
    publicService
      .listEvents({ limit: 50 })
      .then((res) => {
        if (!active) return;
        setEvents(res.items as unknown as HealthcareEvent[]);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load events right now."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function updateFilter<
    K extends keyof typeof defaultFilters
  >(
    key: K,
    value: (typeof defaultFilters)[K]
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPage(1);
  }

  function resetFilters() {
    setFilters(defaultFilters);
    setSort("UPCOMING");
    setPage(1);
  }

  const filteredEvents = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    const location = filters.location.trim().toLowerCase();

    const result = events.filter((event) => {
      const searchableText = [
        event.title,
        event.description,
        event.organizer,
        event.category,
        event.location,
      ]
        .join(" ")
        .toLowerCase();

      if (search && !searchableText.includes(search)) {
        return false;
      }

      if (
        location &&
        !event.location.toLowerCase().includes(location)
      ) {
        return false;
      }

      if (
        filters.category !== "ALL" &&
        event.category !== filters.category
      ) {
        return false;
      }

      if (
        filters.mode &&
        event.mode !== filters.mode
      ) {
        return false;
      }

      if (
        filters.price === "FREE" &&
        event.price !== 0
      ) {
        return false;
      }

      if (
        filters.price === "PAID" &&
        event.price <= 0
      ) {
        return false;
      }

      if (
        filters.certificateOnly &&
        !event.certificateProvided
      ) {
        return false;
      }

      if (
        filters.registrationOpenOnly &&
        !event.registrationOpen
      ) {
        return false;
      }

      return true;
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "PRICE_LOW":
          return a.price - b.price;

        case "PRICE_HIGH":
          return b.price - a.price;

        case "NAME_ASC":
          return a.title.localeCompare(b.title);

        default:
          return (
            new Date(a.startDate).getTime() -
            new Date(b.startDate).getTime()
          );
      }
    });
  }, [events, filters, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEvents.length / PAGE_SIZE)
  );

  const visibleEvents = filteredEvents.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  return (
    <div className="min-h-screen bg-brand-background">

      {/* Page Hero */}

      <section className="relative overflow-hidden bg-brand-primary">

        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute right-20 top-16 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">

          <div className="flex items-center gap-2 text-emerald-200">

            <GraduationCap size={20} />

            <span className="text-xs font-semibold tracking-widest">

              LEARN. CONNECT. ADVANCE.

            </span>

          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">

            Healthcare Events & Courses

          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-emerald-100">

            Discover healthcare conferences,
            professional workshops, webinars
            and training courses to advance
            your knowledge and career.

          </p>

          {/* Search Bar */}

          <div className="mt-8 grid max-w-4xl gap-3 rounded-2xl bg-white p-3 shadow-xl md:grid-cols-[1.4fr_1fr_auto]">

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-4">

              <Search
                size={21}
                className="shrink-0 text-brand-secondary"
              />

              <input
                type="search"
                aria-label="Search events and courses"
                placeholder="Search events or courses"
                value={filters.search}
                onChange={(event) =>
                  updateFilter("search", event.target.value)
                }
                className="w-full min-w-0 bg-transparent text-sm text-slate-700 outline-none"
              />

            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-4">

              <MapPin
                size={21}
                className="shrink-0 text-brand-secondary"
              />

              <input
                type="search"
                aria-label="Event location"
                placeholder="Location"
                value={filters.location}
                onChange={(event) =>
                  updateFilter("location", event.target.value)
                }
                className="w-full min-w-0 bg-transparent text-sm text-slate-700 outline-none"
              />

            </div>

            <a
              href="#event-results"
              className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-4 text-sm font-semibold text-white hover:bg-brand-secondary"
            >

              Explore Events

              <ArrowRight size={18} />

            </a>

          </div>

        </div>

      </section>

      {/* Event Categories */}

      <section className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-5 py-5 sm:px-8">

          {categories.map((category) => (
            <button
              key={category.value}
              type="button"
              aria-pressed={
                filters.category === category.value
              }
              onClick={() =>
                updateFilter("category", category.value)
              }
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                filters.category === category.value
                  ? "bg-brand-primary text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50 hover:text-brand-primary"
              }`}
            >

              {category.label}

            </button>
          ))}

        </div>

      </section>

      {/* Listing Area */}

      <section
        id="event-results"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 sm:px-8"
      >
        <PublicFetchBanner
          loading={loading}
          error={error}
          loadingMessage="Loading events and courses..."
          onRetry={() => {
            setError("");
            setLoading(true);
            setReloadKey((k) => k + 1);
          }}
        />

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-2xl font-bold text-brand-dark">

              Explore Events & Courses

            </h2>

            <p className="mt-2 text-sm text-slate-500">

              {filteredEvents.length} opportunities found

            </p>

          </div>

          <button
            type="button"
            onClick={() =>
              setShowFilters((previous) => !previous)
            }
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-brand-primary lg:hidden"
          >

            {showFilters ? (
              <X size={18} />
            ) : (
              <SlidersHorizontal size={18} />
            )}

            Filters

          </button>

        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">

          {/* Filters Sidebar */}

          <aside
            className={`${
              showFilters ? "block" : "hidden"
            } rounded-2xl border border-slate-200 bg-white p-5 lg:block`}
          >

            <div className="flex items-center justify-between gap-2">

              <h3 className="flex items-center gap-2 font-bold text-brand-dark">

                <SlidersHorizontal size={18} />

                Filters

              </h3>

              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1 text-xs font-semibold text-brand-secondary hover:underline"
              >

                <RotateCcw size={13} />

                Reset

              </button>

            </div>

            {/* Event Mode */}

            <div className="mt-6 border-t border-slate-100 pt-5">

              <label
                htmlFor="event-mode"
                className="text-sm font-semibold text-brand-dark"
              >

                Event Mode

              </label>

              <select
                id="event-mode"
                value={filters.mode}
                onChange={(event) =>
                  updateFilter("mode", event.target.value)
                }
                className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600"
              >

                {eventModes.map((mode) => (
                  <option
                    key={mode.value}
                    value={mode.value}
                  >

                    {mode.label}

                  </option>
                ))}

              </select>

            </div>

            {/* Price Filter */}

            <div className="mt-6 border-t border-slate-100 pt-5">

              <h4 className="text-sm font-semibold text-brand-dark">

                Price

              </h4>

              <div className="mt-4 space-y-3">

                {priceOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                  >

                    <input
                      type="radio"
                      name="event-price"
                      checked={filters.price === option.value}
                      onChange={() =>
                        updateFilter("price", option.value)
                      }
                      className="accent-emerald-700"
                    />

                    {option.label}

                  </label>
                ))}

              </div>

            </div>

            {/* Additional Filters */}

            <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">

              <h4 className="text-sm font-semibold text-brand-dark">

                Additional Filters

              </h4>

              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">

                <input
                  type="checkbox"
                  checked={filters.certificateOnly}
                  onChange={(event) =>
                    updateFilter(
                      "certificateOnly",
                      event.target.checked
                    )
                  }
                  className="mt-1 accent-emerald-700"
                />

                Certificate Provided

              </label>

              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">

                <input
                  type="checkbox"
                  checked={filters.registrationOpenOnly}
                  onChange={(event) =>
                    updateFilter(
                      "registrationOpenOnly",
                      event.target.checked
                    )
                  }
                  className="mt-1 accent-emerald-700"
                />

                Registration Open

              </label>

            </div>

          </aside>

          {/* Results */}

          <div className="min-w-0">

            {/* Sorting */}

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

              <p className="text-sm text-slate-500">

                Showing {visibleEvents.length} of{" "}
                {filteredEvents.length} events

              </p>

              <div className="relative">

                <select
                  aria-label="Sort events"
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setPage(1);
                  }}
                  className="appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-10 text-sm text-slate-600"
                >

                  {sortOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >

                      {option.label}

                    </option>
                  ))}

                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                />

              </div>

            </div>

            {/* Event Cards */}

            {visibleEvents.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

                {visibleEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                  />
                ))}

              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-20 text-center">

                <SearchX
                  size={48}
                  strokeWidth={1.5}
                  className="mx-auto text-brand-secondary"
                />

                <h3 className="mt-5 text-xl font-bold text-brand-dark">

                  No Events Found

                </h3>

                <p className="mt-3 text-sm text-slate-500">

                  Try changing your search or filters.

                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
                >

                  Clear Filters

                </button>

              </div>
            )}

            {/* Pagination */}

            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap justify-center gap-2">

                {Array.from({
                  length: totalPages,
                }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-current={
                      page === index + 1
                        ? "page"
                        : undefined
                    }
                    onClick={() => setPage(index + 1)}
                    className={`h-10 w-10 rounded-lg text-sm font-semibold ${
                      page === index + 1
                        ? "bg-brand-primary text-white"
                        : "border border-slate-200 bg-white text-slate-600"
                    }`}
                  >

                    {index + 1}

                  </button>
                ))}

              </div>
            )}

            <p className="mt-7 text-xs text-slate-500">

              Events, dates and prices shown are
              demonstration data.

            </p>

          </div>

        </div>

      </section>

      {/* Registration CTA */}

      <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">

        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-emerald-100/60 p-8 sm:p-10 lg:flex-row lg:items-center">

          <div>

            <CalendarDays
              size={30}
              className="text-brand-secondary"
            />

            <h2 className="mt-4 text-2xl font-bold text-brand-primary">

              Keep Learning. Keep Growing.

            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">

              Join D5 Connect to discover healthcare
              opportunities, professional development
              programmes and industry events.

            </p>

          </div>

          <Link
            href="/register?role=job-seeker"
            className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-brand-primary px-6 py-4 text-sm font-semibold text-white hover:bg-brand-secondary"
          >

            Join D5 Connect

            <ArrowRight size={18} />

          </Link>

        </div>

      </section>

    </div>
  );
}
