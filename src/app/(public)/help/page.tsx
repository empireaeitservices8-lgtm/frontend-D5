import type { Metadata } from "next";
import HelpContent from "@/components/public/information/HelpContent";

export const metadata: Metadata = {
  title: "Help Centre | D5 Connect",
  description:
    "Find answers to frequently asked questions about D5 Connect.",
};

export default function HelpPage() {
  return <HelpContent />;
}