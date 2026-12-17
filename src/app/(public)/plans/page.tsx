import type { Metadata } from "next";

import PricingPlans from "@/components/public/plans/PricingPlans";

export const metadata: Metadata = {
  title: "Subscription & Pricing Plans | D5 Connect",

  description:
    "Explore flexible membership plans for healthcare professionals and employers on D5 Connect.",
};

export default function PlansPage() {
  return <PricingPlans />;
}