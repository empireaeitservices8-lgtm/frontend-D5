import type { Metadata } from "next";
import AboutContent from "@/components/public/information/AboutContent";

export const metadata: Metadata = {
  title: "About Us | D5 Connect",
  description:
    "Discover the mission, vision and purpose of D5 Connect, a dedicated healthcare recruitment platform.",
};

export default function AboutPage() {
  return <AboutContent />;
}