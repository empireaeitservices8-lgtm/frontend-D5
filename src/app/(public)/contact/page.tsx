import type { Metadata } from "next";
import ContactContent from "@/components/public/information/ContactContent";

export const metadata: Metadata = {
  title: "Contact Us | D5 Connect",
  description:
    "Contact D5 Connect for healthcare recruitment, account and platform support.",
};

export default function ContactPage() {
  return <ContactContent />;
}