import type { Metadata } from "next";

import NewsListing from "@/components/public/news/NewsListing";

export const metadata: Metadata = {
  title: "Healthcare News & Insights | D5 Connect",
  description:
    "Explore healthcare news, medical innovations, recruitment trends and professional career guidance.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NewsPage() {
  return <NewsListing />;
}