"use client";

import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";

import {
  CalendarDays,
  Clock3,
  MapPin,
  Award,
  Video,
  Building2,
  ArrowRight,
  GraduationCap,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type { HealthcareEvent } from "@/types/event";

import {
  registrationStatusConfig,
  type EventRegistration,
} from "@/types/eventRegistration";

interface DashboardEventCardProps {
  event: HealthcareEvent;
  registration?: EventRegistration;
  now: number;
  onRegister: (event: HealthcareEvent) => void;
  onCancel: (registration: EventRegistration) => void;
}

export default function DashboardEventCard({
  event,
  registration,
  now,
  onRegister,
  onCancel,
}: DashboardEventCardProps) {
  const parsedDate = event.startDate ? new Date(event.startDate) : null;
  const formattedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? new Intl.DateTimeFormat("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        }).format(parsedDate)
      : "Date TBA";

  let formattedPrice = "Free";
  if (event.price && event.price > 0) {
    try {
      formattedPrice = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: event.currency || "INR",
        maximumFractionDigits: 0,
      }).format(event.price);
    } catch {
      formattedPrice = `INR ${event.price}`;
    }
  }

  const hasStarted =
    now > 0 &&
    new Date(event.startDate).getTime() <= now;

  const registrationClosed =
    !event.registrationOpen || hasStarted;

  const isRegistered =
    registration?.status === "REGISTERED";

  const isCompleted =
    registration?.status === "COMPLETED";

  const paymentPending =
    registration?.status === "PAYMENT_PENDING";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md">

      <div className="relative h-44 overflow-hidden bg-emerald-50">

        {event.image ? (
          <SafeImage
            src={event.image}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
            fallback={
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-50">
                <GraduationCap
                  size={65}
                  strokeWidth={1.2}
                  className="text-brand-secondary"
                />
              </div>
            }
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-50">
            <GraduationCap
              size={65}
              strokeWidth={1.2}
              className="text-brand-secondary"
            />
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-brand-primary">
          {event.category.replaceAll("_", " ")}
        </span>

        {event.certificateProvided && (
          <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-brand-secondary">
            <Award size={15} />
            Certificate
          </span>
        )}

      </div>

      <div className="flex flex-1 flex-col p-5">

        <div className="flex flex-wrap items-center justify-between gap-2">

          <span className="flex items-center gap-1.5 text-xs font-medium text-brand-secondary">

            {event.mode === "ONLINE" ? (
              <Video size={15} />
            ) : (
              <MapPin size={15} />
            )}

            {event.mode}

          </span>

          <span className="text-sm font-semibold text-brand-primary">
            {formattedPrice}
          </span>

        </div>

        <Link
          href={`/events/${event.id}`}
          className="mt-3 text-lg font-semibold leading-7 text-brand-dark hover:text-brand-secondary"
        >
          {event.title}
        </Link>

        <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-500">
          {event.description}
        </p>

        <div className="mt-4 space-y-3 text-xs text-slate-600">

          <p className="flex items-center gap-2">
            <Building2 size={16} className="text-slate-400" />
            {event.organizer}
          </p>

          <p className="flex items-center gap-2">
            <CalendarDays size={16} className="text-slate-400" />
            {formattedDate}
          </p>

          <p className="flex items-center gap-2">
            <Clock3 size={16} className="text-slate-400" />
            {event.duration}
          </p>

          <p className="flex items-center gap-2">
            <MapPin size={16} className="text-slate-400" />
            {event.location}
          </p>

        </div>

        {registration && (
          <div className="mt-4">

            <span
              className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                registrationStatusConfig[
                  registration.status
                ].className
              }`}
            >
              {
                registrationStatusConfig[
                  registration.status
                ].label
              }
            </span>

          </div>
        )}

        <div className="mt-auto pt-5">

          <div className="space-y-3 border-t border-slate-100 pt-4">

            {isRegistered ? (
              <>

                <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={17} />
                  Registration Confirmed
                </div>

                {!hasStarted &&
                  registration.amount === 0 && (
                    <button
                      type="button"
                      onClick={() => onCancel(registration)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <XCircle size={16} />
                      Cancel Registration
                    </button>
                  )}

              </>
            ) : isCompleted ? (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-700">
                <CheckCircle2 size={17} />
                Event Completed
              </div>
            ) : paymentPending ? (
              <div className="rounded-xl bg-amber-50 p-3 text-center text-xs font-semibold text-amber-700">
                Payment Pending
              </div>
            ) : (
              <button
                type="button"
                disabled={registrationClosed || now === 0}
                onClick={() => onRegister(event)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-xs font-semibold text-white hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {registrationClosed
                  ? "Registration Closed"
                  : event.price === 0
                    ? "Register for Free"
                    : "View Registration"}

                {!registrationClosed && (
                  <ArrowRight size={16} />
                )}

              </button>
            )}

            <Link
              href={`/events/${event.id}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              View Event Details
            </Link>

          </div>

        </div>

      </div>

    </article>
  );
}