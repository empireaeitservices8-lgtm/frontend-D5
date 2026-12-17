import type { Metadata } from "next";
import LegalPage from "@/components/public/information/LegalPage";
import { legalContent } from "@/constants/legalContent";

export const metadata: Metadata = {
  title: "Cookie Policy | D5 Connect",
  robots: { index: false, follow: true },
};

export default function CookiePolicyPage() {
  return <LegalPage document={legalContent.cookies} />;
}