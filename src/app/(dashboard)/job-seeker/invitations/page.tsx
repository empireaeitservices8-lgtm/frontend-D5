
import type { Metadata } from "next";

import JobInvitations from "@/components/dashboard/job-seeker/invitations/JobInvitations";

export const metadata: Metadata = {
  title: "Job Invitations | D5 Connect",
  description:
    "View and respond to healthcare recruitment invitations.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function JobInvitationsPage() {
  return <JobInvitations />;
}
