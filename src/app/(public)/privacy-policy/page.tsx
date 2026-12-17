import type { Metadata } from "next";
import LegalPage from "@/components/public/information/LegalPage";
import { legalContent } from "@/constants/legalContent";

export const metadata: Metadata = {
  title: "Privacy Policy | D5 Connect",
  robots: { index: false, follow: true },
};

export default function PrivacyPolicyPage() {
  return <LegalPage document={legalContent.privacy} />;
}