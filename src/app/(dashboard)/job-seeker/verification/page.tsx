
import type { Metadata } from "next";

import CredentialVerification from "@/components/dashboard/job-seeker/verification/CredentialVerification";

export const metadata: Metadata = {
  title: "Credential Verification | D5 Connect",
  description:
    "Manage your professional healthcare credentials.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function VerificationPage() {
  return <CredentialVerification />;
}
