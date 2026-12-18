import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
    CalendarDays,
    MapPin,
    Clock3,
    Award,
    ArrowRight,
    UsersRound,
    GraduationCap,
    Video,
    HeartPulse,
} from "lucide-react";

import type { HealthcareEvent } from "@/types/event";

interface EventCardProps {
    event: HealthcareEvent;
}

const categoryStyles: Record<
    string,
    { label: string; icon: typeof UsersRound; color: string }
> = {
    CONFERENCE: {
        label: "Conference",
        icon: UsersRound,
        color: "bg-emerald-50 text-emerald-700",
    },
    COURSE: {
        label: "Course",
        icon: GraduationCap,
        color: "bg-blue-50 text-blue-700",
    },
    WEBINAR: {
        label: "Webinar",
        icon: Video,
        color: "bg-violet-50 text-violet-700",
    },
    WORKSHOP: {
        label: "Workshop",
        icon: HeartPulse,
        color: "bg-orange-50 text-orange-700",
    },
    JOB_FAIR: {
        label: "Job Fair",
        icon: UsersRound,
        color: "bg-teal-50 text-teal-700",
    },
    HEALTH_FAIR: {
        label: "Health Fair",
        icon: HeartPulse,
        color: "bg-rose-50 text-rose-700",
    },
    SHORT_COURSE: {
        label: "Short Course",
        icon: GraduationCap,
        color: "bg-indigo-50 text-indigo-700",
    },
};

const modeLabels = {
    ONLINE: "Online",
    OFFLINE: "In Person",
    HYBRID: "Hybrid",
};

function formatCurrency(amount: number, currency?: string) {
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: currency || "INR",
            maximumFractionDigits: 0,
        }).format(amount);
    } catch {
        return `INR ${amount}`;
    }
}

export default function EventCard({
    event,
}: EventCardProps) {
    const category = categoryStyles[event.category] ?? {
        label:
            typeof event.category === "string"
                ? event.category.replaceAll("_", " ")
                : "Event",
        color: "bg-emerald-50 text-emerald-700",
        icon: CalendarDays,
    };

    const Icon = category.icon;

    const parsedDate = event.startDate
        ? new Date(event.startDate)
        : null;
    const formattedDate =
        parsedDate && !Number.isNaN(parsedDate.getTime())
            ? new Intl.DateTimeFormat("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
              }).format(parsedDate)
            : "Date TBA";

    const formattedPrice =
        !event.price || event.price === 0
            ? "Free"
            : formatCurrency(event.price, event.currency);

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-950/5">

            {/* Event Banner */}

            <div
                className={`relative flex h-44 items-center justify-center overflow-hidden ${category.color}`}
            >

                {event.image ? (
                    <SafeImage
                        src={event.image}
                        alt={event.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        fallback={<Icon size={64} strokeWidth={1.2} />}
                    />
                ) : (
                    <Icon size={64} strokeWidth={1.2} />
                )}

                {/* Category Label */}

                <span className="absolute left-4 top-4 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-brand-dark shadow-sm">
                    {category.label}
                </span>

                {/* Event Mode */}

                <span className="absolute right-4 top-4 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
                    {modeLabels[event.mode] ?? event.mode ?? "Online"}
                </span>

            </div>

            {/* Card Content */}

            <div className="flex flex-1 flex-col p-5">

                <p className="text-xs font-medium text-brand-secondary">
                    {event.organizer}
                </p>

                <Link
                    href={`/events/${event.id}`}
                    className="mt-2 text-lg font-bold leading-snug text-brand-dark transition-colors hover:text-brand-primary"
                >
                    {event.title}
                </Link>

                <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                    {event.description}
                </p>

                {/* Event Details */}

                <div className="mt-5 space-y-3">

                    <div className="flex items-center gap-2.5 text-sm text-slate-600">
                        <CalendarDays
                            size={17}
                            className="shrink-0 text-slate-400"
                        />
                        {formattedDate}
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-slate-600">
                        <MapPin
                            size={17}
                            className="shrink-0 text-slate-400"
                        />
                        {event.location}
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-slate-600">
                        <Clock3
                            size={17}
                            className="shrink-0 text-slate-400"
                        />
                        {event.duration}
                    </div>

                </div>

                {/* Certificate */}

                {event.certificateProvided && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">

                        <Award size={17} />

                        Certificate Provided

                    </div>
                )}

                {/* Price and CTA */}

                <div className="mt-auto pt-6">

                    <div className="flex items-center justify-between border-t border-slate-100 pt-4">

                        <div>
                            <p className="text-xs text-slate-500">
                                Registration Fee
                            </p>

                            <p className="mt-1 text-xl font-bold text-brand-primary">
                                {formattedPrice}
                            </p>
                        </div>

                        <span
                            className={`text-xs font-medium ${event.registrationOpen
                                    ? "text-emerald-600"
                                    : "text-slate-500"
                                }`}
                        >
                            {event.registrationOpen
                                ? "Registration Open"
                                : "Registration Closed"}
                        </span>

                    </div>

                    <Link
                        href={`/events/${event.id}`}
                        className="flex w-full items-center justify-between rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
                    >
                        View Details

                        <ArrowRight size={17} />
                    </Link>

                </div>

            </div>

        </article>
    );
}