
import SafeImage from "@/components/common/SafeImage";
import Link from "next/link";

import {
  ArrowLeft,
  ChevronRight,
  CalendarDays,
  Clock3,
  MapPin,
  Video,
  GraduationCap,
  Award,
  UsersRound,
  CheckCircle2,
  Building2,
  Globe,
  ClipboardList,
  ShieldCheck,
  BookOpen,
} from "lucide-react";

import EventActions from "@/components/public/events/EventActions";

import type {
  DetailedEvent,
} from "@/constants/eventDetails";

interface EventDetailsProps {
  event: DetailedEvent;
}

const categoryLabels: Record<string, string> = {
  CONFERENCE: "Conference",
  WORKSHOP: "Workshop",
  WEBINAR: "Webinar",
  COURSE: "Professional Course",
  JOB_FAIR: "Healthcare Job Fair",
  HEALTH_FAIR: "Health Fair",
  SHORT_COURSE: "Short Course",
};

const modeLabels = {
  ONLINE: "Online",
  OFFLINE: "In Person",
  HYBRID: "Hybrid",
};

const fallbackImages: Record<string, string> = {
  CONFERENCE:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=85",

  WORKSHOP:
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=85",

  WEBINAR:
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=85",

  COURSE:
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=85",

  JOB_FAIR:
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85",

  HEALTH_FAIR:
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=85",

  SHORT_COURSE:
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=85",
};

const sectionClass =
  "rounded-2xl border border-slate-200 bg-white p-6 sm:p-8";

function formatDate(date: string) {
  const parsed = date ? new Date(date) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) {
    return "Date TBA";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function formatEventPrice(price?: number | null, currency?: string) {
  const safePrice =
    typeof price === "number" && Number.isFinite(price) ? price : 0;
  if (safePrice === 0) return "Free";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 0,
    }).format(safePrice);
  } catch {
    return `INR ${safePrice}`;
  }
}

export default function EventDetails({
  event,
}: EventDetailsProps) {
  const { details } = event;
  const categoryLabel =
    categoryLabels[event.category] ||
    (typeof event.category === "string"
      ? event.category.replaceAll("_", " ")
      : "Event");
  const modeLabel = modeLabels[event.mode] || event.mode || "Online";

  const price = formatEventPrice(event.price, event.currency);

  const dateLabel =
    event.endDate &&
    event.endDate !== event.startDate
      ? `${formatDate(event.startDate)} – ${formatDate(
          event.endDate
        )}`
      : formatDate(event.startDate);

  const overviewItems = [
    {
      icon: CalendarDays,
      label: "Event Date",
      value: dateLabel,
    },
    {
      icon: Clock3,
      label: "Duration",
      value: event.duration,
    },
    {
      icon: MapPin,
      label: "Location",
      value: event.location,
    },
    {
      icon: Globe,
      label: "Event Mode",
      value: modeLabel,
    },
    {
      icon: GraduationCap,
      label: "Category",
      value: categoryLabel,
    },
    {
      icon: Award,
      label: "Certificate",
      value: event.certificateProvided
        ? "Provided"
        : "Not Provided",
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
            href="/events"
            className="hover:text-brand-primary"
          >
            Events & Courses
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-brand-dark">
            {event.title}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {/* Back Link */}

        <Link
          href="/events"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Events
        </Link>

        {/* Event Hero */}

        <section className="overflow-hidden rounded-3xl bg-brand-primary">
          <div className="grid items-stretch lg:grid-cols-2">

            {/* Hero Content */}

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white">
                  {categoryLabel}
                </span>

                <span className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-emerald-100">
                  {modeLabel}
                </span>
              </div>

              <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {event.title}
              </h1>

              <p className="mt-5 text-sm leading-8 text-emerald-100 sm:text-base">
                {event.description}
              </p>

              <div className="mt-7 space-y-4 text-sm text-white/90">
                <div className="flex items-center gap-3">
                  <CalendarDays
                    size={19}
                    className="shrink-0 text-emerald-200"
                  />
                  {dateLabel}
                </div>

                <div className="flex items-center gap-3">
                  <MapPin
                    size={19}
                    className="shrink-0 text-emerald-200"
                  />
                  {event.location}
                </div>

                <div className="flex items-center gap-3">
                  <Building2
                    size={19}
                    className="shrink-0 text-emerald-200"
                  />
                  Organized by {event.organizer}
                </div>
              </div>
            </div>

            {/* Event Image */}

            <div className="relative min-h-[280px] bg-emerald-800 lg:min-h-[420px]">
              <SafeImage
                src={
                  event.image ||
                  fallbackImages[event.category] ||
                  fallbackImages.CONFERENCE
                }
                fallbackSrc={fallbackImages.CONFERENCE}
                alt={`Illustrative image for ${event.title}`}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          </div>
        </section>

        <p className="mt-4 text-xs text-slate-500">
          Demonstration event. Images, agenda,
          dates and fees are illustrative.
        </p>

        {/* Main Content */}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">

          {/* Left Column */}

          <div className="min-w-0 space-y-6">

            {/* About Event */}

            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-brand-dark">
                About the Event
              </h2>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                {details.about}
              </p>
            </section>

            {/* Overview */}

            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-brand-dark">
                Event Overview
              </h2>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {overviewItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                        <Icon size={22} />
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

            {/* Learning Outcomes */}

            <section className={sectionClass}>
              <div className="flex items-center gap-3">
                <BookOpen
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  What You&apos;ll Learn
                </h2>
              </div>

              <div className="mt-6 space-y-4">
                {details.learningOutcomes.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-brand-secondary"
                    />

                    <p className="text-sm leading-7 text-slate-600">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Event Agenda */}

            <section className={sectionClass}>
              <div className="flex items-center gap-3">
                <ClipboardList
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Programme Agenda
                </h2>
              </div>

              <div className="mt-6 space-y-5">
                {details.agenda.map((item, index) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-sm font-bold text-brand-primary">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-brand-dark">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm leading-7 text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Target Audience */}

            <section className={sectionClass}>
              <div className="flex items-center gap-3">
                <UsersRound
                  size={23}
                  className="text-brand-secondary"
                />

                <h2 className="text-xl font-bold text-brand-dark">
                  Who Should Attend?
                </h2>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {details.targetAudience.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </section>

            {/* Requirements */}

            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-brand-dark">
                Participation Requirements
              </h2>

              <ul className="mt-5 space-y-3">
                {details.requirements.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                  >
                    <CheckCircle2
                      size={18}
                      className="mt-1 shrink-0 text-brand-secondary"
                    />

                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Certificate */}

            {event.certificateProvided && (
              <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-brand-secondary">
                    <Award size={30} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-brand-primary">
                      Certificate of Participation
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-emerald-800">
                      This sample event includes a
                      certificate. Actual eligibility
                      and issuance will depend on the
                      organizer&apos;s requirements.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Organizer */}

            <section className={sectionClass}>
              <h2 className="text-xl font-bold text-brand-dark">
                About the Organizer
              </h2>

              <div className="mt-6 flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                  <Building2 size={28} />
                </div>

                <div>
                  <h3 className="font-bold text-brand-dark">
                    {event.organizer}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    {details.organizerDescription}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Sidebar */}

          <aside className="space-y-6 lg:sticky lg:top-28">

            {/* Registration Card */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Registration Fee
              </p>

              <div className="mt-3 text-4xl font-bold tracking-tight text-brand-primary">
                {price}
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {event.price === 0
                  ? "No registration fee"
                  : "Per participant"}
              </p>

              <div
                className={`mt-5 flex items-center gap-2 rounded-lg p-3 text-xs font-semibold ${
                  event.registrationOpen
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    event.registrationOpen
                      ? "bg-emerald-500"
                      : "bg-slate-400"
                  }`}
                />

                {event.registrationOpen
                  ? "Registration Open"
                  : "Registration Closed"}
              </div>

              <div className="my-6 space-y-4 border-y border-slate-100 py-5">
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <CalendarDays
                    size={18}
                    className="shrink-0 text-brand-secondary"
                  />
                  {dateLabel}
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Clock3
                    size={18}
                    className="text-brand-secondary"
                  />
                  {event.duration}
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  {event.mode === "ONLINE" ? (
                    <Video
                      size={18}
                      className="text-brand-secondary"
                    />
                  ) : (
                    <MapPin
                      size={18}
                      className="text-brand-secondary"
                    />
                  )}

                  {modeLabel}
                </div>

                {event.certificateProvided && (
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Award
                      size={18}
                      className="text-brand-secondary"
                    />
                    Certificate Included
                  </div>
                )}
              </div>

              <EventActions
                eventId={event.id}
                eventTitle={event.title}
                registrationOpen={
                  event.registrationOpen
                }
              />
            </div>

            {/* Registration Notice */}

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  size={22}
                  className="text-brand-secondary"
                />

                <h3 className="text-sm font-bold text-brand-primary">
                  Registration Information
                </h3>
              </div>

              <p className="mt-3 text-xs leading-6 text-emerald-800">
                Review the event information and
                organizer requirements before
                registering. No actual payments
                are collected in this demonstration.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
