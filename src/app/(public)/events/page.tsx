import type { Metadata } from "next";

import EventsListing from "@/components/public/events/EventsListing";

export const metadata: Metadata = {
  title: "Healthcare Events & Courses | D5 Connect",

  description:
    "Discover healthcare conferences, workshops, webinars and professional training courses on D5 Connect.",
};

export default function EventsPage() {
  return <EventsListing />;
}