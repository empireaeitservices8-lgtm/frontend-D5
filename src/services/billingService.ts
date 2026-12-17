import { apiRequest } from "@/lib/api";

export interface MembershipPlanDto {
  id: string;
  code: string;
  name: string;
  audience: "JOB_SEEKER" | "EMPLOYER";
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  jobPostLimit: number | null;
  talentSearchLimit: number | null;
  featuredJobAccess: boolean;
  features: string[];
  isActive: boolean;
  isPopular: boolean;
}

export interface SubscriptionDto {
  id: string;
  planId: string;
  billingCycle: "monthly" | "yearly";
  pricePaid: number;
  currency: string;
  status: string;
  startsAt: string;
  endsAt: string;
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
      entitlements: {
        planName: string;
        planCode: string;
        jobPostLimit: number | null;
        talentSearchLimit: number | null;
        featuredJobAccess: boolean;
        isActive: boolean;
      };
      history: Array<{
        id: string;
        billingCycle: string;
        pricePaid: number;
        currency: string;
        status: string;
        startsAt: string;
        endsAt: string;
        plan: { name: string; code: string };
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
    billingCycle: "monthly" | "yearly";
  }) {
    const res = await apiRequest<{
      subscription: SubscriptionDto;
      payment: PaymentDto;
    }>("/billing/checkout", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

