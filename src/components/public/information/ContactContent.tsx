
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import {
  MessageSquare,
  BriefcaseBusiness,
  Building2,
  Headphones,
  ArrowRight,
  Send,
  Info,
} from "lucide-react";

import PageHeader from "./PageHeader";
import { publicService } from "@/services/publicService";

const enquiryTypes = [
  "General Enquiry",
  "Job Seeker Support",
  "Employer Support",
  "Subscription & Billing",
  "Credential Verification",
  "Events & Courses",
  "Technical Support",
  "Report an Issue",
  "Other",
];

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  enquiryType: "",
  subject: "",
  message: "",
  consent: false,
};

const supportOptions = [
  {
    icon: BriefcaseBusiness,
    title: "Job Seeker Support",
    description:
      "Get help with profiles, job applications and career opportunities.",
    href: "/help",
  },
  {
    icon: Building2,
    title: "Employer Support",
    description:
      "Find assistance with recruitment, job postings and candidate management.",
    href: "/help",
  },
  {
    icon: Headphones,
    title: "Technical Support",
    description:
      "Get assistance with account access and platform-related issues.",
    href: "/help",
  },
];

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

export default function ContactContent() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function updateField<K extends keyof typeof initialForm>(
    key: K,
    value: (typeof initialForm)[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
    setStatus("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError("");
    setStatus("");

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.enquiryType ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.message.trim().length < 20) {
      setError("Please enter a message of at least 20 characters.");
      return;
    }

    if (!form.consent) {
      setError("Please acknowledge the privacy notice.");
      return;
    }

    try {
      setSubmitting(true);
      await publicService.submitContact({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        enquiryType: form.enquiryType,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setForm(initialForm);
      setStatus(
        "Thank you for contacting D5 Connect. Your enquiry has been received by our support team."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your enquiry right now."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#f7f9f6]">
      <PageHeader
        eyebrow="GET IN TOUCH"
        title="Let's start a"
        highlight="conversation."
        description="Have questions about D5 Connect? Find assistance with recruitment, career opportunities, memberships and platform support."
        breadcrumb="Contact Us"
      />

      <section className="mx-auto grid max-w-7xl items-start gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-20">

        {/* Support Information */}

        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-brand-dark">
            How can we help?
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600">
            Choose the relevant support category or complete
            the enquiry form.
          </p>

          <div className="mt-8 space-y-5">
            {supportOptions.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-300"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                    <Icon size={23} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-brand-dark">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <ArrowRight
                    size={18}
                    className="mt-1 shrink-0 text-brand-secondary transition-transform group-hover:translate-x-1"
                  />
                </Link>
              );
            })}
          </div>

          <div className="mt-7 rounded-2xl bg-brand-primary p-7 text-white">
            <MessageSquare size={27} className="text-emerald-200" />

            <h3 className="mt-4 text-xl font-semibold">
              Looking for a quick answer?
            </h3>

            <p className="mt-3 text-sm leading-7 text-emerald-100">
              Visit our Help Centre for answers to frequently
              asked questions.
            </p>

            <Link
              href="/help"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
            >
              Visit Help Centre
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        {/* Contact Form */}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <h2 className="text-2xl font-semibold text-brand-dark">
            Send us a message
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-500">
            Complete the form below with your enquiry details.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fullName"
                  className="text-sm font-medium text-brand-dark"
                >
                  Full Name *
                </label>

                <input
                  id="fullName"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Your full name"
                  value={form.fullName}
                  onChange={(e) =>
                    updateField("fullName", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-brand-dark"
                >
                  Email Address *
                </label>

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="phone"
                  className="text-sm font-medium text-brand-dark"
                >
                  Phone Number
                </label>

                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={25}
                  placeholder="Optional"
                  value={form.phone}
                  onChange={(e) =>
                    updateField("phone", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="enquiryType"
                  className="text-sm font-medium text-brand-dark"
                >
                  Enquiry Type *
                </label>

                <select
                  id="enquiryType"
                  required
                  value={form.enquiryType}
                  onChange={(e) =>
                    updateField("enquiryType", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select enquiry type</option>

                  {enquiryTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="subject"
                className="text-sm font-medium text-brand-dark"
              >
                Subject *
              </label>

              <input
                id="subject"
                type="text"
                required
                maxLength={150}
                placeholder="Enter your subject"
                value={form.subject}
                onChange={(e) =>
                  updateField("subject", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="text-sm font-medium text-brand-dark"
              >
                Message *
              </label>

              <textarea
                id="message"
                rows={6}
                required
                minLength={20}
                maxLength={2000}
                placeholder="Tell us how we can help..."
                value={form.message}
                onChange={(e) =>
                  updateField("message", e.target.value)
                }
                className={`${inputClass} resize-y`}
              />

              <p className="mt-2 text-right text-xs text-slate-400">
                {form.message.length}/2000
              </p>
            </div>

            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                required
                checked={form.consent}
                onChange={(e) =>
                  updateField("consent", e.target.checked)
                }
                className="mt-1 accent-emerald-700"
              />

              <span className="text-xs leading-6 text-slate-600">
                I have read the{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-brand-secondary underline"
                >
                  Privacy Policy
                </Link>{" "}
                and understand that my enquiry information may
                be processed to provide support.
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {status && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl bg-slate-100 p-4 text-sm leading-6 text-slate-700"
              >
                <Info size={19} className="mt-1 shrink-0" />
                {status}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-brand-primary px-6 py-4 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
            >
              <Send size={18} />
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
