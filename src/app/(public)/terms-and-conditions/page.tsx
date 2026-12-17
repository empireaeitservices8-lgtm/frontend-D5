import type { Metadata } from "next";
import LegalPage from "@/components/public/information/LegalPage";
import { legalContent } from "@/constants/legalContent";

export const metadata: Metadata = {
  title: "Terms & Conditions | D5 Connect",
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return <LegalPage document={legalContent.terms} />;
}