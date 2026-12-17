
import type { Metadata } from "next";

import ProfessionalNetwork from "@/components/dashboard/job-seeker/network/ProfessionalNetwork";

export const metadata: Metadata = {
  title: "My Network | D5 Connect",
  description:
    "Connect with healthcare professionals and grow your professional network.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NetworkPage() {
  return <ProfessionalNetwork />;
}
