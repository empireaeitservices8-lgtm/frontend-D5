"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  CalendarDays,
  GraduationCap,
  Award,
  Search,
  Compass,
  CheckCircle2,
  BookOpen,
  Info,
  AlertCircle,
  X,
  ArrowRight,
} from "lucide-react";

import { eventRegistrationService } from "@/services/eventRegistrationService";

import type {
  HealthcareEvent,
  EventType,
  EventMode,
} from "@/types/event";

import type {
  EventDashboardTab,
  EventRegistration,
} from "@/types/eventRegistration";

import DashboardEventCard from "./DashboardEventCard";

import EventRegistrationModal from "./EventRegistrationModal";

const PAGE_SIZE = 6;

interface CourseItem {
  id: string;
  title: string;
  description: string;
  category: string;
  instructorName: string;
  duration: string;
  mode: EventMode;
  price: number;
  currency: string;
  certificateProvided: boolean;
  enrolledCount: number;
}

export default function DashboardEvents() {
  const [events, setEvents] = useState<HealthcareEvent[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const [activeTab, setActiveTab] =
    useState<EventDashboardTab>("DISCOVER");

  const [search, setSearch] = useState("");

  const [category, setCategory] =
    useState<EventType | "ALL">("ALL");

  const [mode, setMode] =
    useState<EventMode | "ALL">("ALL");

  const [freeOnly, setFreeOnly] = useState(false);

  const [certificateOnly, setCertificateOnly] =
    useState(false);

  const [selectedEvent, setSelectedEvent] =
    useState<HealthcareEvent | null>(null);

  const [page, setPage] = useState(1);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [now, setNow] = useState(0);

  const loadEventsAndCourses = useCallback(async () => {
    try {
      setLoadingEvents(true);
      const [eventsRes, regsRes, coursesRes, enrollRes] = await Promise.all([
        eventRegistrationService.getEvents({ limit: 50 }),
        eventRegistrationService.getRegistrations({ limit: 50 }),
        eventRegistrationService.getCourses({ limit: 24 }),
        eventRegistrationService.getMyCourseEnrollments(),
      ]);
      setEvents(eventsRes.data.items);
      setRegistrations(
        regsRes.data.items.map((r) => {
          const rawStatus = String(r.status);
          const mappedStatus: EventRegistration["status"] =
            rawStatus === "ATTENDED"
              ? "COMPLETED"
              : rawStatus === "CANCELLED"
                ? "CANCELLED"
                : "REGISTERED";
          return {
            id: r.id,
            eventId: r.eventId,
            status: mappedStatus,
            registeredAt: r.registeredAt,
            updatedAt: r.registeredAt,
            completedAt: r.certificateIssuedAt,
            certificateStatus: r.certificateIssuedAt
              ? "AVAILABLE"
              : r.event?.certificateProvided
                ? "PENDING"
                : "NOT_APPLICABLE",
            certificateUrl: r.certificateCode
              ? `/job-seeker/events?certificate=${r.certificateCode}`
              : undefined,
            amount: r.event?.price ?? 0,
            currency: r.event?.currency ?? "INR",
          };
        })
      );
      setCourses(coursesRes.data.items);
      setEnrolledCourseIds(
        new Set(
          enrollRes.data
            .filter((item) => item.status !== "CANCELLED")
            .map((item) => item.courseId)
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load events and courses."
      );
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setNow(Date.now());
      void loadEventsAndCourses();
    }, 0);
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [loadEventsAndCourses]);

  const activeRegistrations = registrations.filter(
    (item) => item.status !== "CANCELLED"
  );

  const registeredEvents = activeRegistrations.filter(
    (item) => item.status === "REGISTERED"
  );

  const completedEvents = activeRegistrations.filter(
    (item) => item.status === "COMPLETED"
  );

  const certificates = completedEvents.filter(
    (item) =>
      item.certificateStatus === "AVAILABLE" &&
      Boolean(item.certificateUrl)
  );

  const upcomingEvents = registeredEvents.filter(
    (registration) => {
      const event = events.find(
        (item) => item.id === registration.eventId
      );

      return (
        event &&
        now > 0 &&
        new Date(event.startDate).getTime() > now
      );
    }
  );

  const tabs = [
    {
      id: "DISCOVER" as const,
      label: "Discover Events",
      icon: Compass,
      count: events.length,
    },
    {
      id: "REGISTERED" as const,
      label: "My Registrations",
      icon: CalendarDays,
      count: registeredEvents.length,
    },
    {
      id: "COMPLETED" as const,
      label: "Completed",
      icon: CheckCircle2,
      count: completedEvents.length,
    },
    {
      id: "CERTIFICATES" as const,
      label: "My Certificates",
      icon: Award,
      count: certificates.length,
    },
  ];

  const stats = [
    {
      label: "My Registrations",
      value: activeRegistrations.length,
      icon: BookOpen,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Upcoming Events",
      value: upcomingEvents.length,
      icon: CalendarDays,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Completed Events",
      value: completedEvents.length,
      icon: GraduationCap,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Certificates Earned",
      value: certificates.length,
      icon: Award,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  const filteredEvents = events
    .filter((event) => {
      const registration = activeRegistrations.find(
        (item) => item.eventId === event.id
      );

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        [
          event.title,
          event.description,
          event.organizer,
          event.location,
        ].some((value) =>
          value.toLowerCase().includes(query)
        );

      const matchesCategory =
        category === "ALL" ||
        event.category === category;

      const matchesMode =
        mode === "ALL" || event.mode === mode;

      const matchesPrice =
        !freeOnly || event.price === 0;

      const matchesCertificate =
        !certificateOnly ||
        event.certificateProvided;

      const matchesTab =
        activeTab === "DISCOVER" ||
        (
          activeTab === "REGISTERED" &&
          registration?.status === "REGISTERED"
        ) ||
        (
          activeTab === "COMPLETED" &&
          registration?.status === "COMPLETED"
        ) ||
        (
          activeTab === "CERTIFICATES" &&
          registration?.status === "COMPLETED" &&
          registration.certificateStatus === "AVAILABLE" &&
          Boolean(registration.certificateUrl)
        );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesMode &&
        matchesPrice &&
        matchesCertificate &&
        matchesTab
      );
    })
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() -
        new Date(b.startDate).getTime()
    );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEvents.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleEvents = filteredEvents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function clearFilters() {
    setSearch("");
    setCategory("ALL");
    setMode("ALL");
    setFreeOnly(false);
    setCertificateOnly(false);
    setPage(1);
  }

  function changeTab(tab: EventDashboardTab) {
    setActiveTab(tab);
    clearFilters();
  }

  async function handleRegister(eventId: string) {
    await eventRegistrationService.registerForEvent({ eventId });
    await loadEventsAndCourses();

    setMessage("Event registration confirmed successfully.");
    setError("");
  }

  async function handleEnrollCourse(courseId: string) {
    if (enrollingId) return;
    setEnrollingId(courseId);
    setError("");
    setMessage("");
    try {
      await eventRegistrationService.enrollInCourse(courseId);
      await loadEventsAndCourses();
      setMessage("Course enrollment confirmed successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to enroll in course."
      );
    } finally {
      setEnrollingId(null);
    }
  }

  async function handleCancel(
    registration: EventRegistration
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this registration?"
    );

    if (!confirmed) return;

    try {
      await eventRegistrationService.cancelRegistration(registration.id);
      await loadEventsAndCourses();

      setMessage(
        "Registration cancelled successfully."
      );

      setError("");
    } catch (err) {
      setMessage("");

      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel registration."
      );
    }
  }

  const emptyStates: Record<
    EventDashboardTab,
    {
      title: string;
      description: string;
    }
  > = {
    DISCOVER: {
      title: "No matching events",
      description:
        "Try changing your filters to discover more events and courses.",
    },
    REGISTERED: {
      title: "No registered events",
      description:
        "Register for healthcare events to continue your professional development.",
    },
    COMPLETED: {
      title: "No completed events",
      description:
        "Events will appear here once your attendance or course completion is confirmed.",
    },
    CERTIFICATES: {
      title: "No certificates available",
      description:
        "Your certificates will appear here after they are issued by the authorized event organizer.",
    },
  };

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Events & Courses
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Learn, develop and advance your healthcare career.
        </p>

      </div>

      {/* Hero Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-7 text-white sm:p-9">

        <GraduationCap
          size={250}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-10 -right-5 text-white/10"
        />

        <div className="relative max-w-2xl">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <GraduationCap size={26} />
          </div>

          <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">
            Invest in your professional growth
          </h2>

          <p className="mt-3 text-sm leading-7 text-emerald-100">
            Discover healthcare conferences, workshops,
            webinars and professional training programmes
            designed to strengthen your skills and advance
            your career.
          </p>

          <button
            type="button"
            onClick={() => changeTab("DISCOVER")}
            className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-primary"
          >
            Explore Events
            <ArrowRight size={18} />
          </button>

        </div>

      </section>

      {/* Events & Courses Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

        <Info
          size={20}
          className="mt-0.5 shrink-0 text-emerald-700"
        />

        <p className="text-xs leading-6 text-emerald-800">
          {loadingEvents
            ? "Loading healthcare events and continuing education courses..."
            : "Browse upcoming conferences, workshops, webinars, and courses. Registrations and course enrollments are saved to your profile."}
        </p>

      </div>

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
        >

          <CheckCircle2 size={20} />

          <span className="flex-1">{message}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >

          <AlertCircle size={20} />

          <span className="flex-1">{error}</span>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={23} />
              </div>

              <p className="mt-4 text-xs font-medium text-slate-500">
                {stat.label}
              </p>

              <p className="mt-2 text-2xl font-semibold text-brand-dark">
                {stat.value}
              </p>

            </div>
          );
        })}

      </section>

      {/* Tabs and Filters */}

      <section className="rounded-2xl border border-slate-200 bg-white">

        <div className="flex gap-2 overflow-x-auto border-b border-slate-100 p-3">

          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                onClick={() => changeTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold ${
                  activeTab === tab.id
                    ? "bg-emerald-50 text-brand-primary"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >

                <Icon size={17} />

                {tab.label}

                <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px]">
                  {tab.count}
                </span>

              </button>
            );
          })}

        </div>

        <div className="space-y-4 p-5">

          <div className="grid gap-3 lg:grid-cols-[1fr_200px_180px]">

            <div className="relative">

              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                aria-label="Search events"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search events, courses or organizers..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
              />

            </div>

            <select
              aria-label="Event category"
              value={category}
              onChange={(event) => {
                setCategory(
                  event.target.value as EventType | "ALL"
                );
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600"
            >

              <option value="ALL">All Categories</option>
              <option value="CONFERENCE">Conferences</option>
              <option value="WORKSHOP">Workshops</option>
              <option value="WEBINAR">Webinars</option>
              <option value="JOB_FAIR">Job Fairs</option>
              <option value="HEALTH_FAIR">Health Fairs</option>
              <option value="SHORT_COURSE">Short Courses</option>
              <option value="COURSE">Courses</option>

            </select>

            <select
              aria-label="Event mode"
              value={mode}
              onChange={(event) => {
                setMode(
                  event.target.value as EventMode | "ALL"
                );
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600"
            >

              <option value="ALL">All Modes</option>
              <option value="ONLINE">Online</option>
              <option value="OFFLINE">Offline</option>
              <option value="HYBRID">Hybrid</option>

            </select>

          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex flex-wrap gap-5">

              <label className="flex items-center gap-2 text-xs text-slate-600">

                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={(event) => {
                    setFreeOnly(event.target.checked);
                    setPage(1);
                  }}
                  className="h-4 w-4 accent-emerald-700"
                />

                Free Events Only

              </label>

              <label className="flex items-center gap-2 text-xs text-slate-600">

                <input
                  type="checkbox"
                  checked={certificateOnly}
                  onChange={(event) => {
                    setCertificateOnly(event.target.checked);
                    setPage(1);
                  }}
                  className="h-4 w-4 accent-emerald-700"
                />

                Certificate Provided

              </label>

            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-brand-secondary hover:underline"
            >
              Clear Filters
            </button>

          </div>

        </div>

      </section>

      {/* Event Results */}

      <section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-xl font-semibold text-brand-dark">
            {tabs.find((tab) => tab.id === activeTab)?.label}
          </h2>

          <p className="text-xs text-slate-500">
            {filteredEvents.length} results found
          </p>

        </div>

        {visibleEvents.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {visibleEvents.map((event) => {
              const registration =
                activeRegistrations.find(
                  (item) => item.eventId === event.id
                );

              return (
                <DashboardEventCard
                  key={event.id}
                  event={event}
                  registration={registration}
                  now={now}
                  onRegister={setSelectedEvent}
                  onCancel={handleCancel}
                />
              );
            })}

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">

              {activeTab === "CERTIFICATES" ? (
                <Award size={36} strokeWidth={1.5} />
              ) : (
                <CalendarDays size={36} strokeWidth={1.5} />
              )}

            </div>

            <h3 className="mt-5 text-xl font-semibold text-brand-dark">
              {emptyStates[activeTab].title}
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              {emptyStates[activeTab].description}
            </p>

            <button
              type="button"
              onClick={() => changeTab("DISCOVER")}
              className="mt-6 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
            >
              Discover Events
            </button>

          </div>
        )}

        {/* Pagination */}

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-500">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>

          </div>
        )}

      </section>

      {/* Healthcare Courses */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-brand-dark">
              Healthcare Courses & Training
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enroll in accredited continuing education courses.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {courses.length} published courses
          </span>
        </div>

        {courses.length > 0 ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => {
              const isEnrolled = enrolledCourseIds.has(course.id);
              return (
                <article
                  key={course.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                        {course.category}
                      </span>
                      <span className="text-slate-500">{course.mode}</span>
                    </div>
                    <h3 className="mt-3 font-semibold text-brand-dark">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Instructor: {course.instructorName} · {course.duration}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-semibold text-emerald-700">
                      {course.price === 0
                        ? "Free"
                        : `${course.currency} ${course.price.toLocaleString("en-IN")}`}
                    </span>
                    <button
                      type="button"
                      disabled={isEnrolled || enrollingId === course.id}
                      onClick={() => void handleEnrollCourse(course.id)}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                        isEnrolled
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-brand-primary text-white hover:bg-brand-secondary disabled:opacity-50"
                      }`}
                    >
                      {isEnrolled
                        ? "Enrolled"
                        : enrollingId === course.id
                          ? "Enrolling..."
                          : "Enroll Now"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            No courses have been published yet.
          </p>
        )}
      </section>

      {/* Professional Development */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
            <GraduationCap size={23} />
          </div>

          <h2 className="font-semibold text-brand-dark">
            Continuing Professional Development
          </h2>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">

          {[
            "Stay updated with healthcare industry developments.",
            "Improve clinical and professional skills.",
            "Connect with healthcare experts and educators.",
            "Earn certificates from eligible training programmes.",
          ].map((item) => (
            <div
              key={item}
              className="flex items-start gap-3 text-sm leading-6 text-slate-600"
            >

              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-brand-secondary"
              />

              {item}

            </div>
          ))}

        </div>

      </section>

      {selectedEvent && (
        <EventRegistrationModal
          key={selectedEvent.id}
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onRegister={handleRegister}
        />
      )}

    </div>
  );
}