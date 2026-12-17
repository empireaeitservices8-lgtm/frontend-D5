
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
  Search,
  SearchX,
  ChevronDown,
  UserRound,
  Building2,
  CreditCard,
  ShieldCheck,
  CalendarDays,
  Settings,
  ArrowRight,
  MessageSquare,
} from "lucide-react";

import PageHeader from "./PageHeader";

import {
  helpFAQs,
  helpCategories,
} from "@/constants/helpFAQs";

const supportTopics = [
  {
    icon: UserRound,
    title: "Job Seekers",
    category: "JOB_SEEKER",
  },
  {
    icon: Building2,
    title: "Employers",
    category: "EMPLOYER",
  },
  {
    icon: Settings,
    title: "Account Settings",
    category: "ACCOUNT",
  },
  {
    icon: CreditCard,
    title: "Subscriptions",
    category: "SUBSCRIPTION",
  },
  {
    icon: ShieldCheck,
    title: "Verification",
    category: "VERIFICATION",
  },
  {
    icon: CalendarDays,
    title: "Events & Courses",
    category: "EVENTS",
  },
];

export default function HelpContent() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [openFAQ, setOpenFAQ] = useState<string | null>(null);

  const filteredFAQs = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return helpFAQs.filter((faq) => {
      const matchesCategory =
        category === "ALL" || faq.category === category;

      const matchesSearch =
        !keyword ||
        `${faq.question} ${faq.answer}`
          .toLowerCase()
          .includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  function selectCategory(value: string) {
    setCategory(value);
    setOpenFAQ(null);
  }

  function resetFilters() {
    setSearch("");
    setCategory("ALL");
    setOpenFAQ(null);
  }

  return (
    <div className="bg-[#f7f9f6]">
      <PageHeader
        eyebrow="D5 CONNECT SUPPORT"
        title="How can we"
        highlight="help you today?"
        description="Find answers to frequently asked questions and discover how to make the most of D5 Connect."
        breadcrumb="Help Centre"
      />

      {/* Search */}

      <section className="mx-auto max-w-4xl px-5 pt-10 sm:px-8">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <Search size={24} className="shrink-0 text-brand-secondary" />

          <input
            type="search"
            aria-label="Search help articles"
            placeholder="Search for answers..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpenFAQ(null);
            }}
            className="w-full bg-transparent text-base text-slate-700 outline-none"
          />
        </div>
      </section>

      {/* Support Topics */}

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <h2 className="text-center text-2xl font-semibold text-brand-dark">
          Browse support topics
        </h2>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {supportTopics.map((topic) => {
            const Icon = topic.icon;

            return (
              <button
                key={topic.category}
                type="button"
                aria-pressed={category === topic.category}
                onClick={() => selectCategory(topic.category)}
                className={`group flex items-center gap-4 rounded-2xl border p-6 text-left transition-colors ${
                  category === topic.category
                    ? "border-emerald-400 bg-emerald-50"
                    : "border-slate-200 bg-white hover:border-emerald-300"
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-brand-primary">
                  <Icon size={23} />
                </div>

                <span className="flex-1 font-semibold text-brand-dark">
                  {topic.title}
                </span>

                <ArrowRight
                  size={18}
                  className="text-brand-secondary transition-transform group-hover:translate-x-1"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}

      <section className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        <h2 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Frequently asked questions
        </h2>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-4">
          {helpCategories.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={category === item.value}
              onClick={() => selectCategory(item.value)}
              className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-semibold ${
                category === item.value
                  ? "bg-brand-primary text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="mt-3 text-sm text-slate-500">
          {filteredFAQs.length} questions found
        </p>

        <div className="mt-6 space-y-3">
          {filteredFAQs.map((faq) => {
            const isOpen = openFAQ === faq.id;

            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`answer-${faq.id}`}
                  onClick={() =>
                    setOpenFAQ(isOpen ? null : faq.id)
                  }
                  className="flex w-full items-center justify-between gap-5 p-6 text-left"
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
                  id={`answer-${faq.id}`}
                  hidden={!isOpen}
                  className="px-6 pb-6 text-sm leading-8 text-slate-600"
                >
                  {faq.answer}
                </div>
              </div>
            );
          })}
        </div>

        {filteredFAQs.length === 0 && (
          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-12 text-center">
            <SearchX
              size={44}
              className="mx-auto text-brand-secondary"
            />

            <h3 className="mt-5 text-xl font-semibold text-brand-dark">
              No answers found
            </h3>

            <p className="mt-3 text-sm text-slate-500">
              Try another keyword or support category.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white"
            >
              Reset Search
            </button>
          </div>
        )}
      </section>

      {/* Contact CTA */}

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-7 rounded-3xl bg-brand-primary p-8 text-white lg:flex-row lg:items-center lg:p-12">
          <div>
            <MessageSquare size={30} className="text-emerald-200" />

            <h2 className="mt-5 text-3xl font-semibold">
              Still need help?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100">
              Visit our contact page for additional support
              and enquiry options.
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-brand-primary hover:bg-emerald-100"
          >
            Contact Support
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
