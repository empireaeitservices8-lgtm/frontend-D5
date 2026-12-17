import Link from "next/link";
import { ArrowRight } from "lucide-react";

import EventCard from "@/components/public/events/EventCard";

import { featuredEvents } from "@/constants/featuredEvents";

import type { HealthcareEvent } from "@/types/event";

interface RelatedEventsProps {
  currentEvent: HealthcareEvent;
}

export default function RelatedEvents({
  currentEvent,
}: RelatedEventsProps) {
  function getScore(event: HealthcareEvent) {
    return (
      Number(
        event.category === currentEvent.category
      ) * 3 +
      Number(
        event.mode === currentEvent.mode
      ) * 2 +
      Number(event.registrationOpen)
    );
  }

  const relatedEvents = featuredEvents
    .filter(
      (event) => event.id !== currentEvent.id
    )
    .sort(
      (a, b) => getScore(b) - getScore(a)
    )
    .slice(0, 3);

  if (relatedEvents.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-brand-dark sm:text-3xl">
              You May Also Be Interested In
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Discover more healthcare events
              and professional learning opportunities.
            </p>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
          >
            View All Events
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
            />
          ))}
        </div>

      </div>
    </section>
  );
}