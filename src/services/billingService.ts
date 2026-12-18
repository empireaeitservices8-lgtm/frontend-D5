import { apiRequest } from "@/lib/api";

export interface MembershipPlanDto {
  id: string;
  code: string;
  name: string;
  audience: "JOB_SEEKER" | "EMPLOYER";
  description: string;
  price: number;
  durationMonths: number;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  applicationLimit: number;
  isUnlimitedApplications: boolean;
  jobPostLimit: number;
  isUnlimitedJobPosts: boolean;
  talentSearchAccess: boolean;
  talentSearchLimit: number | null;
  viewApplicantsAccess: boolean;
  chatAccess: boolean;
  newsPostAccess: boolean;
  portfolioAccess: boolean;
  featuredProfileAccess: boolean;
  featuredJobAccess: boolean;
  features: string[];
  isActive: boolean;
  isPopular: boolean;
}

export interface PlanEntitlementsDto {
  hasActivePlan: boolean;
  isActive: boolean;
  subscriptionId: string | null;
  planName: string | null;
  planCode: string | null;
  pricePaid: number | null;
  currency: string;
  durationMonths: number | null;
  startsAt: string | null;
  endsAt: string | null;
  isTestSubscription: boolean;
  applicationLimit: number;
  isUnlimitedApplications: boolean;
  applicationsUsed: number;
  applicationsRemaining: number | null;
  jobPostLimit: number;
  isUnlimitedJobPosts: boolean;
  jobPostsUsed: number;
  jobPostsReserved: number;
  jobPostsRemaining: number | null;
  viewApplicantsAccess: boolean;
  talentSearchAccess: boolean;
  chatAccess: boolean;
  newsPostAccess: boolean;
  portfolioAccess: boolean;
  featuredProfileAccess: boolean;
  featuredJobAccess: boolean;
}

export interface SubscriptionDto {
  id: string;
  planId: string;
  billingCycle: string;
  pricePaid: number;
  priceSnapshot: number;
  planNameSnapshot: string;
  planCodeSnapshot: string;
  durationMonthsSnapshot: number;
  currency: string;
  status: string;
  startsAt: string;
  endsAt: string;
  isTestSubscription: boolean;
  applicationsUsed: number;
  jobPostsUsed: number;
  jobPostsReserved: number;
  plan: MembershipPlanDto;
}

export interface PaymentDto {
  id: string;
  transactionRef: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: string;
  isTestPayment: boolean;
  provider: string;
  planName: string;
  billingCycle: string;
  durationMonths?: number;
  paidAt: string | null;
  createdAt: string;
}

export const billingService = {
  async listPlans() {
    const res = await apiRequest<MembershipPlanDto[]>("/billing/plans");
    return res.data;
  },

  async getMySubscription() {
    const res = await apiRequest<{
      currentSubscription: SubscriptionDto | null;
      scheduledRenewal: SubscriptionDto | null;
      entitlements: PlanEntitlementsDto;
      history: Array<{
        id: string;
        billingCycle: string;
        pricePaid: number;
        priceSnapshot: number;
        planNameSnapshot: string;
        durationMonthsSnapshot: number;
        currency: string;
        status: string;
        startsAt: string;
        endsAt: string;
        isTestSubscription: boolean;
        plan: { name: string; code: string; durationMonths: number };
      }>;
    }>("/billing/subscription");
    return res.data;
  },

  async listPayments() {
    const res = await apiRequest<PaymentDto[]>("/billing/payments");
    return res.data;
  },

  async testCheckout(payload: {
    planId: string;
    mode?: "NEW" | "RENEW";
    idempotencyKey?: string;
  }) {
    const res = await apiRequest<{
      idempotentReplay: boolean;
      subscription: SubscriptionDto;
      payment: PaymentDto;
    }>("/billing/checkout", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
