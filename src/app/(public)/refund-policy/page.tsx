import type { Metadata } from "next";
import LegalPage from "@/components/public/information/LegalPage";
import { legalContent } from "@/constants/legalContent";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | D5 Connect",
  robots: { index: false, follow: true },
};

export default function RefundPolicyPage() {
  return <LegalPage document={legalContent.refund} />;
}