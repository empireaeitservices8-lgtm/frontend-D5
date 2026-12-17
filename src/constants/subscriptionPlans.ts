
export type PlanAudience = "job-seeker" | "employer";

export type BillingCycle = "monthly" | "yearly";

export interface SubscriptionPlan {
  id: string;
  name: string;
  audience: PlanAudience;
  description: string;
  monthlyPrice: number;
  currency: string;
  features: string[];
  isPopular: boolean;
  buttonText: string;
}

export const YEARLY_DISCOUNT = 0.2;

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "job-seeker-basic",
    name: "Basic",
    audience: "job-seeker",
    description:
      "Everything you need to start your healthcare career journey.",
    monthlyPrice: 0,
    currency: "INR",
    features: [
      "Create a professional profile",
      "Browse healthcare job openings",
      "Apply for available jobs",
      "Save favourite jobs",
      "Track job applications",
      "Access healthcare news",
    ],
    isPopular: false,
    buttonText: "Get Started",
  },
  {
    id: "job-seeker-premium",
    name: "Premium",
    audience: "job-seeker",
    description:
      "Increase your visibility and discover more career opportunities.",
    monthlyPrice: 299,
    currency: "INR",
    features: [
      "Everything in Basic",
      "Enhanced profile visibility",
      "Advanced job alerts",
      "Professional profile analytics",
      "Resume management",
      "Expanded professional networking",
      "Priority customer support",
    ],
    isPopular: true,
    buttonText: "Choose Premium",
  },
  {
    id: "job-seeker-career-plus",
    name: "Career Plus",
    audience: "job-seeker",
    description:
      "Additional tools for ambitious healthcare professionals.",
    monthlyPrice: 599,
    currency: "INR",
    features: [
      "Everything in Premium",
      "Featured professional profile",
      "Advanced profile insights",
      "Professional portfolio showcase",
      "Personalised job recommendations",
      "Professional development resources",
      "Priority support",
    ],
    isPopular: false,
    buttonText: "Choose Career Plus",
  },
  {
    id: "employer-starter",
    name: "Starter",
    audience: "employer",
    description:
      "Get started with healthcare recruitment at no cost.",
    monthlyPrice: 0,
    currency: "INR",
    features: [
      "Create an employer profile",
      "1 active job posting",
      "Receive job applications",
      "Basic candidate management",
      "Employer dashboard",
      "Standard customer support",
    ],
    isPopular: false,
    buttonText: "Get Started",
  },
  {
    id: "employer-professional",
    name: "Professional",
    audience: "employer",
    description:
      "Powerful recruitment tools for growing healthcare organisations.",
    monthlyPrice: 1999,
    currency: "INR",
    features: [
      "Everything in Starter",
      "10 active job postings",
      "Advanced candidate search",
      "Candidate shortlisting",
      "Send job invitations",
      "Recruitment analytics",
      "Candidate credential insights",
      "Priority customer support",
    ],
    isPopular: true,
    buttonText: "Choose Professional",
  },
  {
    id: "employer-enterprise",
    name: "Enterprise",
    audience: "employer",
    description:
      "Comprehensive recruitment solutions for large organisations.",
    monthlyPrice: 4999,
    currency: "INR",
    features: [
      "Everything in Professional",
      "Unlimited active job postings",
      "Featured job listings",
      "Advanced recruitment analytics",
      "Enhanced employer visibility",
      "Expanded talent discovery",
      "Dedicated recruitment support",
      "Priority customer service",
    ],
    isPopular: false,
    buttonText: "Choose Enterprise",
  },
];

export function getPlanPrice(
  plan: SubscriptionPlan,
  billing: BillingCycle
) {
  if (billing === "monthly") {
    return plan.monthlyPrice;
  }

  return Math.round(
    plan.monthlyPrice * 12 * (1 - YEARLY_DISCOUNT)
  );
}

export const jobSeekerComparison = [
  {
    feature: "Professional Profile",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Job Search & Applications",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Application Tracking",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Advanced Job Alerts",
    values: ["—", "Included", "Included"],
  },
  {
    feature: "Profile Analytics",
    values: ["—", "Included", "Advanced"],
  },
  {
    feature: "Featured Profile",
    values: ["—", "—", "Included"],
  },
  {
    feature: "Portfolio Showcase",
    values: ["—", "—", "Included"],
  },
  {
    feature: "Customer Support",
    values: ["Standard", "Priority", "Priority"],
  },
];

export const employerComparison = [
  {
    feature: "Employer Profile",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Active Job Postings",
    values: ["1", "10", "Unlimited"],
  },
  {
    feature: "Application Management",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Advanced Candidate Search",
    values: ["—", "Included", "Included"],
  },
  {
    feature: "Candidate Shortlisting",
    values: ["—", "Included", "Included"],
  },
  {
    feature: "Job Invitations",
    values: ["—", "Included", "Included"],
  },
  {
    feature: "Recruitment Analytics",
    values: ["—", "Included", "Advanced"],
  },
  {
    feature: "Featured Job Listings",
    values: ["—", "—", "Included"],
  },
  {
    feature: "Customer Support",
    values: ["Standard", "Priority", "Dedicated"],
  },
];

export const pricingFAQs = [
  {
    question: "Can I use D5 Connect for free?",
    answer:
      "The proposed Basic and Starter plans provide access to essential job-seeking and recruitment features without a subscription fee.",
  },
  {
    question: "Can I upgrade my subscription later?",
    answer:
      "Subscription upgrades are planned through your account dashboard once subscription management is implemented.",
  },
  {
    question: "What is the difference between monthly and yearly billing?",
    answer:
      "Monthly subscriptions are billed each month. The proposed yearly subscriptions cover twelve months with a 20% discount.",
  },
  {
    question: "Does a paid subscription guarantee employment?",
    answer:
      "No. Subscription plans provide additional platform features and visibility. Employment decisions remain with the recruiting organisations.",
  },
  {
    question: "How can I cancel my subscription?",
    answer:
      "Subscription cancellation will be available through account settings once the payment and subscription systems are implemented.",
  },
  {
    question: "Are online payments currently available?",
    answer:
      "Online payments are not enabled in this demonstration. Payment options will be introduced after backend integration.",
  },
];
