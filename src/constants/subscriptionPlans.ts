export type PlanAudience = "job-seeker" | "employer";

export interface SubscriptionPlan {
  id: string;
  name: string;
  audience: PlanAudience;
  description: string;
  price: number;
  durationMonths: number;
  currency: string;
  applicationLimit?: number;
  isUnlimitedApplications?: boolean;
  jobPostLimit?: number;
  isUnlimitedJobPosts?: boolean;
  talentSearchAccess?: boolean;
  viewApplicantsAccess?: boolean;
  chatAccess?: boolean;
  newsPostAccess?: boolean;
  portfolioAccess?: boolean;
  featuredProfileAccess?: boolean;
  featuredJobAccess?: boolean;
  features: string[];
  isPopular: boolean;
  buttonText: string;
}

export interface AuthoritativePlanFields {
  audience: "JOB_SEEKER" | "EMPLOYER" | PlanAudience;
  durationMonths: number;
  applicationLimit?: number;
  isUnlimitedApplications?: boolean;
  jobPostLimit?: number;
  isUnlimitedJobPosts?: boolean;
  talentSearchAccess?: boolean;
  viewApplicantsAccess?: boolean;
  chatAccess?: boolean;
  newsPostAccess?: boolean;
  portfolioAccess?: boolean;
  featuredProfileAccess?: boolean;
  featuredJobAccess?: boolean;
  features?: unknown;
}

export function derivePlanFeatures(plan: AuthoritativePlanFields): string[] {
  const isJobSeeker =
    plan.audience === "JOB_SEEKER" || plan.audience === "job-seeker";
  const months = Math.max(1, Number(plan.durationMonths || 1));

  const structured: string[] = [
    `${months}-month membership duration`,
  ];

  if (isJobSeeker) {
    const appLimit = Math.max(0, Number(plan.applicationLimit ?? 0));
    structured.push(
      plan.isUnlimitedApplications
        ? "Unlimited job applications"
        : appLimit === 1
          ? "Up to 1 job application"
          : `Up to ${appLimit} job applications`
    );
    if (plan.portfolioAccess) {
      structured.push("Public portfolio directory listing");
    }
    if (plan.featuredProfileAccess) {
      structured.push("Featured professional profile placement");
    }
    if (plan.chatAccess) {
      structured.push("Direct messaging & chat access");
    }
    if (plan.newsPostAccess) {
      structured.push("Submit healthcare news articles");
    }
  } else {
    const jobLimit = Math.max(0, Number(plan.jobPostLimit ?? 0));
    structured.push(
      plan.isUnlimitedJobPosts
        ? "Unlimited job postings"
        : jobLimit === 1
          ? "Up to 1 job posting"
          : `Up to ${jobLimit} job postings`
    );
    if (plan.viewApplicantsAccess !== false) {
      structured.push("View & manage job applicants");
    }
    if (plan.talentSearchAccess) {
      structured.push("Talent search directory access");
    }
    if (plan.featuredJobAccess) {
      structured.push("Featured job listings access");
    }
    if (plan.chatAccess) {
      structured.push("Direct messaging & chat access");
    }
    if (plan.newsPostAccess) {
      structured.push("Submit healthcare news articles");
    }
  }

  const rawList = Array.isArray(plan.features)
    ? plan.features.map((f) => String(f || "").trim()).filter(Boolean)
    : [];

  const seen = new Set(structured.map((item) => item.toLowerCase()));
  const custom: string[] = [];

  for (const raw of rawList) {
    const lower = raw.toLowerCase();
    if (seen.has(lower)) continue;

    // Filter legacy conflicting tier references and hardcoded quota strings;
    // authoritative limits and capabilities are already emitted above.
    const isConflictingOrRedundant =
      /^everything in /i.test(raw) ||
      /\b\d+\s*(?:active\s+)?job\s+post|unlimited\s*(?:active\s+)?job\s+post|\b\d+\s*(?:job\s+)?application|unlimited\s*(?:job\s+)?application|membership\s+duration|month\s+validity|apply for available jobs|receive job applications/i.test(
        raw
      ) ||
      (!plan.featuredProfileAccess && /featured\s+professional\s+profile/i.test(raw)) ||
      (!plan.featuredJobAccess && /featured\s+job/i.test(raw)) ||
      (!plan.talentSearchAccess && /talent\s+search|candidate\s+search/i.test(raw)) ||
      (!plan.portfolioAccess && /portfolio/i.test(raw)) ||
      (!plan.chatAccess && /direct\s+messaging|chat\s+access/i.test(raw)) ||
      (!plan.newsPostAccess && /healthcare\s+news|news\s+posting/i.test(raw)) ||
      (/featured\s+job\s+listings?/i.test(raw) && Boolean(plan.featuredJobAccess)) ||
      (/featured\s+professional\s+profile/i.test(raw) &&
        Boolean(plan.featuredProfileAccess)) ||
      (/talent\s+search\s+directory|direct\s+messaging\s*&\s*news\s+posting/i.test(
        raw
      ));

    if (isConflictingOrRedundant) continue;

    seen.add(lower);
    custom.push(raw);
  }

  return [...structured, ...custom];
}

export function buildComparisonRows(
  audience: PlanAudience,
  plans: SubscriptionPlan[]
): Array<{ feature: string; values: string[] }> {
  if (plans.length === 0) {
    return audience === "job-seeker"
      ? jobSeekerComparison
      : employerComparison;
  }

  const formatDurationCell = (months: number) =>
    months === 1 ? "1 Month" : `${months} Months`;

  if (audience === "job-seeker") {
    return [
      {
        feature: "Duration",
        values: plans.map((p) => formatDurationCell(p.durationMonths)),
      },
      {
        feature: "Job Application Allowance",
        values: plans.map((p) =>
          p.isUnlimitedApplications
            ? "Unlimited"
            : String(p.applicationLimit ?? 0)
        ),
      },
      {
        feature: "Chat & Messaging",
        values: plans.map((p) => (p.chatAccess ? "Included" : "—")),
      },
      {
        feature: "Healthcare News Posting",
        values: plans.map((p) => (p.newsPostAccess ? "Included" : "—")),
      },
      {
        feature: "Public Portfolio Listing",
        values: plans.map((p) => (p.portfolioAccess ? "Included" : "—")),
      },
      {
        feature: "Featured Professional Profile",
        values: plans.map((p) => (p.featuredProfileAccess ? "Included" : "—")),
      },
    ];
  }

  return [
    {
      feature: "Duration",
      values: plans.map((p) => formatDurationCell(p.durationMonths)),
    },
    {
      feature: "Job Posting Allowance",
      values: plans.map((p) =>
        p.isUnlimitedJobPosts ? "Unlimited" : String(p.jobPostLimit ?? 0)
      ),
    },
    {
      feature: "Applicant Review",
      values: plans.map((p) =>
        p.viewApplicantsAccess !== false ? "Included" : "—"
      ),
    },
    {
      feature: "Talent Search Directory",
      values: plans.map((p) => (p.talentSearchAccess ? "Included" : "—")),
    },
    {
      feature: "Chat & Messaging",
      values: plans.map((p) => (p.chatAccess ? "Included" : "—")),
    },
    {
      feature: "Healthcare News Posting",
      values: plans.map((p) => (p.newsPostAccess ? "Included" : "—")),
    },
    {
      feature: "Featured Job Listings",
      values: plans.map((p) => (p.featuredJobAccess ? "Included" : "—")),
    },
  ];
}

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "job-seeker-basic",
    name: "Basic",
    audience: "job-seeker",
    description:
      "Essential tools to start applying for verified healthcare jobs.",
    price: 299,
    durationMonths: 1,
    currency: "INR",
    features: [
      "1-month membership duration",
      "Up to 10 job applications",
      "Direct messaging & chat access",
      "Submit healthcare news articles",
      "Basic profile & credential uploads",
    ],
    isPopular: false,
    buttonText: "Choose Basic",
  },
  {
    id: "job-seeker-standard",
    name: "Standard",
    audience: "job-seeker",
    description:
      "Expanded job applications and public portfolio visibility for healthcare professionals.",
    price: 799,
    durationMonths: 3,
    currency: "INR",
    features: [
      "3-month membership duration",
      "Up to 40 job applications",
      "Public portfolio directory listing",
      "Direct messaging & chat access",
      "Submit healthcare news articles",
    ],
    isPopular: true,
    buttonText: "Choose Standard",
  },
  {
    id: "job-seeker-premium",
    name: "Premium",
    audience: "job-seeker",
    description:
      "Unlimited job applications, portfolio showcase, and featured professional profile.",
    price: 2499,
    durationMonths: 12,
    currency: "INR",
    features: [
      "12-month membership duration",
      "Unlimited job applications",
      "Featured professional profile placement",
      "Public portfolio directory listing",
      "Direct messaging & news posting",
    ],
    isPopular: false,
    buttonText: "Choose Premium",
  },
  {
    id: "employer-starter",
    name: "Starter",
    audience: "employer",
    description:
      "Essential healthcare hiring access for clinics and smaller facilities.",
    price: 1999,
    durationMonths: 1,
    currency: "INR",
    features: [
      "1-month membership duration",
      "Up to 3 job postings",
      "Applicant management & review",
      "Submit healthcare news articles",
    ],
    isPopular: false,
    buttonText: "Choose Starter",
  },
  {
    id: "employer-business",
    name: "Business",
    audience: "employer",
    description:
      "Multi-month hiring with talent search and direct candidate messaging.",
    price: 4999,
    durationMonths: 3,
    currency: "INR",
    features: [
      "3-month membership duration",
      "Up to 15 job postings",
      "Talent search directory access",
      "Direct messaging & chat access",
      "Submit healthcare news articles",
    ],
    isPopular: true,
    buttonText: "Choose Business",
  },
  {
    id: "employer-enterprise",
    name: "Enterprise",
    audience: "employer",
    description:
      "Full-year unlimited hiring with featured jobs and talent discovery.",
    price: 14999,
    durationMonths: 12,
    currency: "INR",
    features: [
      "12-month membership duration",
      "Unlimited job postings",
      "Featured job listings access",
      "Talent search directory access",
      "Direct messaging & news posting",
    ],
    isPopular: false,
    buttonText: "Choose Enterprise",
  },
];

export const jobSeekerComparison = [
  {
    feature: "Duration",
    values: ["1 Month", "3 Months", "12 Months"],
  },
  {
    feature: "Job Application Allowance",
    values: ["10", "40", "Unlimited"],
  },
  {
    feature: "Chat & Messaging",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Healthcare News Posting",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Public Portfolio Listing",
    values: ["—", "Included", "Included"],
  },
  {
    feature: "Featured Professional Profile",
    values: ["—", "—", "Included"],
  },
];

export const employerComparison = [
  {
    feature: "Duration",
    values: ["1 Month", "3 Months", "12 Months"],
  },
  {
    feature: "Job Posting Allowance",
    values: ["3", "15", "Unlimited"],
  },
  {
    feature: "Applicant Review",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Talent Search Directory",
    values: ["—", "Included", "Included"],
  },
  {
    feature: "Chat & Messaging",
    values: ["—", "Included", "Configurable"],
  },
  {
    feature: "Healthcare News Posting",
    values: ["Included", "Included", "Included"],
  },
  {
    feature: "Featured Job Listings",
    values: ["—", "—", "Included"],
  },
];

export const pricingFAQs = [
  {
    question: "Can I browse jobs and manage my profile without a paid plan?",
    answer:
      "Yes. Account creation, profile updates, credential uploads, and job browsing remain accessible. Active memberships unlock job applications, job submissions, talent search, and plan-gated networking tools.",
  },
  {
    question: "How do plan durations and renewals work?",
    answer:
      "Each plan has its own validity period (such as 1, 3, or 12 months). Early renewals of your active plan start automatically after your current subscription expires.",
  },
  {
    question: "Do existing subscribers lose benefits if a plan changes later?",
    answer:
      "No. Your purchased limits, pricing, duration, and feature entitlements are locked as an immutable snapshot on your subscription when activated.",
  },
  {
    question: "Does a paid subscription guarantee employment?",
    answer:
      "No. Subscription plans unlock platform quotas and visibility features. Hiring decisions remain solely with recruiting healthcare organizations.",
  },
];
