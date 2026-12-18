import type { Metadata } from "next";
import DashboardEvents from "@/components/dashboard/job-seeker/events/DashboardEvents";

export const metadata: Metadata = {
  title: "Events & Courses | D5 Connect",
  description:
    "Discover healthcare events and professional development courses.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function JobSeekerEventsPage() {
  return <DashboardEvents />;
}

