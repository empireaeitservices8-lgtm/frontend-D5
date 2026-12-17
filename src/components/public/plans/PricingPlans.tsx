
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Minus,
  UserRound,
  Building2,
  Sparkles,
  ShieldCheck,
  CreditCard,
  Headphones,
  ChevronDown,
  CircleHelp,
  Layers3,
} from "lucide-react";

import { publicService } from "@/services/publicService";
import {
  subscriptionPlans as fallbackPlansMeta,
  getPlanPrice,
  jobSeekerComparison,
  employerComparison,
  pricingFAQs,
  YEARLY_DISCOUNT,
  type PlanAudience,
  type BillingCycle,
  type SubscriptionPlan,
} from "@/constants/subscriptionPlans";

function formatPrice(
  price: number,
  currency: string
) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

export default function PricingPlans() {
  const [audience, setAudience] =
    useState<PlanAudience>("job-seeker");

  const [billing, setBilling] =
    useState<BillingCycle>("monthly");

  const [openFAQ, setOpenFAQ] =
    useState<number | null>(0);

  const [livePlans, setLivePlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    publicService
      .listPlans()
      .then((rows) => {
        const mapped: SubscriptionPlan[] = rows.map((p) => {
          const code = String(p.code || "");
          const meta = fallbackPlansMeta.find((item) => item.id === code);
          return {
            id: code || String(p.id),
            name: String(p.name),
            audience:
              String(p.audience) === "EMPLOYER" ? "employer" : "job-seeker",
            description: String(p.description || meta?.description || ""),
            monthlyPrice: Number(p.monthlyPrice || 0),
            currency: String(p.currency || "INR"),
            isPopular: Boolean(p.isPopular),
            buttonText: meta?.buttonText || "Choose Plan",
            features: Array.isArray(p.features)
              ? (p.features as string[])
              : meta?.features || [],
          };
        });
        if (mapped.length > 0) setLivePlans(mapped);
      })
      .catch(() => {});
  }, []);

  const plans = livePlans.filter((plan) => plan.audience === audience);

  const comparison =
    audience === "job-seeker"
      ? jobSeekerComparison
      : employerComparison;

  return (
    <div className="bg-[#f7f9f6]">

      {/* Pricing Hero */}

      <section className="relative overflow-hidden border-b border-emerald-900/10">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-100/70 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-5 py-16 text-center sm:px-8 lg:py-24">

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold tracking-wider text-brand-primary">

            <Sparkles size={16} />

            FLEXIBLE MEMBERSHIP PLANS

          </div>

          <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-[-0.045em] text-brand-dark sm:text-6xl lg:text-7xl">

            Invest in your next

            <span className="block text-brand-secondary">
              opportunity.
            </span>

          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">

            Whether you are building your healthcare
            career or recruiting exceptional talent,
            find a membership plan that fits your needs.

          </p>

          {/* Audience Switch */}

          <div className="mt-9 inline-flex flex-wrap justify-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">

            <button
              type="button"
              aria-pressed={audience === "job-seeker"}
              onClick={() => setAudience("job-seeker")}
              className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-colors sm:px-7 ${
                audience === "job-seeker"
                  ? "bg-brand-primary text-white"
                  : "text-slate-600 hover:bg-emerald-50"
              }`}
            >

              <UserRound size={19} />

              Job Seekers

            </button>

            <button
              type="button"
              aria-pressed={audience === "employer"}
              onClick={() => setAudience("employer")}
              className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-colors sm:px-7 ${
                audience === "employer"
                  ? "bg-brand-primary text-white"
                  : "text-slate-600 hover:bg-emerald-50"
              }`}
            >

              <Building2 size={19} />

              Employers

            </button>

          </div>

        </div>

      </section>

      {/* Pricing Cards */}

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">

        {/* Billing Switch */}

        <div className="mb-12 flex flex-wrap items-center justify-center gap-4">

          <span className="text-sm font-medium text-slate-600">
            Billing cycle:
          </span>

          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1">

            <button
              type="button"
              aria-pressed={billing === "monthly"}
              onClick={() => setBilling("monthly")}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                billing === "monthly"
                  ? "bg-brand-primary text-white"
                  : "text-slate-600"
              }`}
            >

              Monthly

            </button>

            <button
              type="button"
              aria-pressed={billing === "yearly"}
              onClick={() => setBilling("yearly")}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                billing === "yearly"
                  ? "bg-brand-primary text-white"
                  : "text-slate-600"
              }`}
            >

              Yearly

            </button>

          </div>

          <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800">

            Save {YEARLY_DISCOUNT * 100}%

          </span>

        </div>

        {/* Plan Cards */}

        <div className="grid items-stretch gap-7 lg:grid-cols-3">

          {plans.map((plan) => {
            const price = getPlanPrice(plan, billing);

            const isFree = plan.monthlyPrice === 0;

            const yearlySaving =
              plan.monthlyPrice * 12 -
              getPlanPrice(plan, "yearly");

            const registrationParams =
              new URLSearchParams({
                role: audience,
                plan: plan.id,
                billing,
              });

            return (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-[28px] border p-7 transition-shadow sm:p-9 ${
                  plan.isPopular
                    ? "border-brand-primary bg-brand-primary text-white shadow-xl"
                    : "border-slate-200 bg-white text-brand-dark shadow-sm hover:shadow-lg"
                }`}
              >

                {/* Popular Badge */}

                {plan.isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-200 px-5 py-2 text-xs font-bold text-emerald-950">

                    MOST POPULAR

                  </div>
                )}

                {/* Plan Header */}

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    plan.isPopular
                      ? "bg-white/15 text-white"
                      : "bg-emerald-50 text-brand-secondary"
                  }`}
                >

                  <Layers3 size={24} />

                </div>

                <h2 className="mt-6 text-2xl font-semibold tracking-tight">

                  {plan.name}

                </h2>

                <p
                  className={`mt-3 min-h-14 text-sm leading-7 ${
                    plan.isPopular
                      ? "text-emerald-100"
                      : "text-slate-500"
                  }`}
                >

                  {plan.description}

                </p>

                {/* Price */}

                <div className="mt-7">

                  <div className="flex flex-wrap items-end gap-2">

                    <span className="text-5xl font-semibold tracking-tight">

                      {formatPrice(price, plan.currency)}

                    </span>

                    <span
                      className={`pb-1 text-sm ${
                        plan.isPopular
                          ? "text-emerald-100"
                          : "text-slate-500"
                      }`}
                    >

                      {isFree
                        ? ""
                        : billing === "monthly"
                          ? "/ month"
                          : "/ year"}

                    </span>

                  </div>

                  <p
                    className={`mt-3 min-h-6 text-xs ${
                      plan.isPopular
                        ? "text-emerald-100"
                        : "text-slate-500"
                    }`}
                  >

                    {isFree
                      ? "Free membership"
                      : billing === "yearly"
                        ? `Save ${formatPrice(
                            yearlySaving,
                            plan.currency
                          )} annually`
                        : "Billed monthly"}

                  </p>

                </div>

                {/* Select Plan */}

                <Link
                  href={`/register?${registrationParams.toString()}`}
                  className={`group mt-7 flex w-full items-center justify-center gap-3 rounded-xl px-5 py-4 text-sm font-semibold transition-colors ${
                    plan.isPopular
                      ? "bg-white text-brand-primary hover:bg-emerald-100"
                      : "border border-emerald-200 bg-emerald-50 text-brand-primary hover:bg-brand-primary hover:text-white"
                  }`}
                >

                  {plan.buttonText}

                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />

                </Link>

                {/* Features */}

                <div
                  className={`mt-8 flex-1 border-t pt-7 ${
                    plan.isPopular
                      ? "border-white/20"
                      : "border-slate-100"
                  }`}
                >

                  <h3 className="text-sm font-semibold">

                    What&apos;s included

                  </h3>

                  <ul className="mt-6 space-y-4">

                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3"
                      >

                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            plan.isPopular
                              ? "bg-white/15 text-emerald-200"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >

                          <Check size={13} strokeWidth={3} />

                        </div>

                        <span
                          className={`text-sm leading-6 ${
                            plan.isPopular
                              ? "text-emerald-50"
                              : "text-slate-600"
                          }`}
                        >

                          {feature}

                        </span>

                      </li>
                    ))}

                  </ul>

                </div>

              </article>
            );
          })}

        </div>

        <p className="mt-7 text-center text-xs leading-6 text-slate-500">

          Prices and membership benefits are
          proposed demonstration values.
          No payment is collected when selecting a plan.

        </p>

        {/* Trust Information */}

        <div className="mt-12 grid gap-6 border-t border-emerald-900/10 pt-9 sm:grid-cols-3">

          {[
            {
              icon: ShieldCheck,
              title: "Privacy Focused",
              description:
                "Responsible handling of professional information.",
            },
            {
              icon: CreditCard,
              title: "Flexible Billing",
              description:
                "Monthly and yearly membership options.",
            },
            {
              icon: Headphones,
              title: "Member Support",
              description:
                "Support for your platform experience.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-4 sm:justify-center"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-emerald-100 bg-white text-brand-secondary">

                  <Icon size={23} />

                </div>

                <div>

                  <h3 className="text-sm font-semibold text-brand-dark">

                    {item.title}

                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">

                    {item.description}

                  </p>

                </div>

              </div>
            );
          })}

        </div>

      </section>

      {/* Feature Comparison */}

      <section className="border-y border-slate-200 bg-white">

        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">

          <div className="text-center">

            <p className="text-xs font-semibold tracking-widest text-brand-secondary">

              FIND THE RIGHT FIT

            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-brand-dark sm:text-4xl">

              Compare membership plans

            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500">

              Explore the features included
              in each membership option.

            </p>

          </div>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200">

            <table className="w-full min-w-[650px] text-left text-sm">

              <thead className="bg-emerald-50">

                <tr>

                  <th
                    scope="col"
                    className="w-[40%] px-6 py-6 font-semibold text-brand-dark"
                  >

                    Features

                  </th>

                  {plans.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className="px-5 py-6 text-center font-semibold text-brand-primary"
                    >

                      {plan.name}

                    </th>
                  ))}

                </tr>

              </thead>

              <tbody>

                {comparison.map((item, index) => (
                  <tr
                    key={item.feature}
                    className={`border-t border-slate-100 ${
                      index % 2 === 0
                        ? "bg-white"
                        : "bg-slate-50/60"
                    }`}
                  >

                    <th
                      scope="row"
                      className="px-6 py-5 font-medium text-slate-700"
                    >

                      {item.feature}

                    </th>

                    {item.values.map((value, i) => (
                      <td
                        key={i}
                        className="px-5 py-5 text-center text-slate-600"
                      >

                        {value === "Included" ? (
                          <>
                            <Check
                              aria-hidden="true"
                              size={20}
                              className="mx-auto text-emerald-600"
                            />

                            <span className="sr-only">
                              Included
                            </span>
                          </>
                        ) : value === "—" ? (
                          <>
                            <Minus
                              aria-hidden="true"
                              size={17}
                              className="mx-auto text-slate-300"
                            />

                            <span className="sr-only">
                              Not included
                            </span>
                          </>
                        ) : (
                          <span className="font-medium">

                            {value}

                          </span>
                        )}

                      </td>
                    ))}

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        </div>

      </section>

      {/* Frequently Asked Questions */}

      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:py-24">

        <div className="text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-brand-primary">

            <CircleHelp size={28} />

          </div>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-brand-dark sm:text-4xl">

            Frequently asked questions

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500">

            Everything you need to know
            about D5 Connect memberships.

          </p>

        </div>

        <div className="mt-10 space-y-4">

          {pricingFAQs.map((faq, index) => {
            const isOpen = openFAQ === index;

            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >

                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`pricing-faq-${index}`}
                  onClick={() =>
                    setOpenFAQ(isOpen ? null : index)
                  }
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >

                  <span className="text-sm font-semibold text-brand-dark sm:text-base">

                    {faq.question}

                  </span>

                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-brand-secondary transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />

                </button>

                <div
                  id={`pricing-faq-${index}`}
                  hidden={!isOpen}
                  className="px-6 pb-6 text-sm leading-7 text-slate-600"
                >

                  {faq.answer}

                </div>

              </div>
            );
          })}

        </div>

      </section>

      {/* Contact CTA */}

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">

        <div className="relative overflow-hidden rounded-3xl bg-brand-primary p-8 text-white sm:p-12 lg:p-16">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10"
          />

          <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">

            <div>

              <p className="text-xs font-semibold tracking-widest text-emerald-200">

                WE ARE HERE TO HELP

              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">

                Need a tailored recruitment solution?

              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-100">

                Connect with our team to discuss
                your organisation&apos;s healthcare
                recruitment requirements.

              </p>

            </div>

            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-brand-primary hover:bg-emerald-100"
            >

              Contact Our Team

              <ArrowUpRight size={18} />

            </Link>

          </div>

        </div>

      </section>

    </div>
  );
}
