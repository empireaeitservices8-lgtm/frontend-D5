"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import EventDetails from "@/components/public/events/EventDetails";
import { publicService } from "@/services/publicService";
import type { DetailedEvent } from "@/constants/eventDetails";

export default function EventDetailsPage() {
  const params = useParams<{ id: string }>();
  const [event, setEvent] = useState<DetailedEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicService
      .getEventById(params.id)
      .then((raw) => {
        setEvent({
          id: String(raw.id),
          title: String(raw.title),
          description: String(raw.description || ""),
          organizer: String(raw.organizer || ""),
          category: (raw.category as DetailedEvent["category"]) || "CONFERENCE",
          mode: (raw.mode as DetailedEvent["mode"]) || "ONLINE",
          image: raw.image ? String(raw.image) : undefined,
          startDate: String(raw.startDate || new Date().toISOString()),
          endDate: raw.endDate ? String(raw.endDate) : undefined,
          location: String(raw.location || ""),
          duration: String(raw.duration || ""),
          price: Number(raw.price || 0),
          currency: String(raw.currency || "INR"),
          certificateProvided: Boolean(raw.certificateProvided),
          registrationOpen: Boolean(raw.registrationOpen),
          isFeatured: Boolean(raw.isFeatured),
          details: {
            about: String(raw.description || ""),
            learningOutcomes: [],
            targetAudience: ["Healthcare Professionals"],
            agenda: [],
            requirements: [],
            organizerDescription: String(raw.organizer || ""),
          },
        });
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Event not found.")
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading event details...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-dark">Event Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          href="/events"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          All Events
        </Link>
      </div>
    );
  }

  return <EventDetails event={event} />;
}
