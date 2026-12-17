import type { Metadata } from "next";

import ProfileOverview from "@/components/dashboard/job-seeker/profile/ProfileOverview";

export const metadata: Metadata = {
  title: "My Profile | D5 Connect",
  description: "Manage your healthcare professional profile.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfilePage() {
  return <ProfileOverview />;
}