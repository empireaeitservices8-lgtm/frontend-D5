import type { Metadata } from "next";
import HelpContent from "@/components/public/information/HelpContent";

export const metadata: Metadata = {
  title: "FAQ & Help Center | D5 Connect",
  description:
    "Frequently asked questions and support resources for D5 Connect healthcare professionals and employers.",
};

export default function FaqPage() {
  return <HelpContent />;
}

