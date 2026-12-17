
import Link from "next/link";

import {
  FileText,
  ArrowRight,
  Info,
} from "lucide-react";

import PageHeader from "./PageHeader";

import type {
  LegalDocument,
} from "@/constants/legalContent";

interface LegalPageProps {
  document: LegalDocument;
}

const legalLinks = [
  {
    label: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    label: "Terms & Conditions",
    href: "/terms-and-conditions",
  },
  {
    label: "Cookie Policy",
    href: "/cookie-policy",
  },
  {
    label: "Refund & Cancellation Policy",
    href: "/refund-policy",
  },
];

export default function LegalPage({
  document,
}: LegalPageProps) {
  return (
    <div className="bg-[#f7f9f6]">
      <PageHeader
        eyebrow="D5 CONNECT LEGAL"
        title={document.title}
        description={document.description}
        breadcrumb={document.title}
      />

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">

        {/* Draft Notice */}

        <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <Info
            size={20}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <div>
            <h2 className="text-sm font-semibold text-amber-900">
              Draft Policy — Not Yet Effective
            </h2>

            <p className="mt-2 text-xs leading-6 text-amber-800">
              This policy is preliminary development content.
              It requires business and legal approval before
              the platform is launched.
            </p>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">

          {/* Sidebar */}

          <aside className="space-y-6 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <FileText size={19} className="text-brand-secondary" />

                <h2 className="font-semibold text-brand-dark">
                  Contents
                </h2>
              </div>

              <nav
                aria-label="Policy contents"
                className="mt-5 space-y-4"
              >
                {document.sections.map((section, index) => (
                  <a
                    key={section.title}
                    href={`#policy-section-${index + 1}`}
                    className="block text-xs leading-6 text-slate-600 hover:text-brand-secondary"
                  >
                    {index + 1}. {section.title}
                  </a>
                ))}
              </nav>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-semibold text-brand-dark">
                Related Policies
              </h2>

              <nav
                aria-label="Related policies"
                className="mt-5 space-y-4"
              >
                {legalLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block text-sm text-brand-secondary hover:underline"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          {/* Policy Content */}

          <article className="min-w-0 rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 lg:p-12">
            <p className="text-xs font-medium text-slate-500">
              Status: Preliminary draft
            </p>

            {document.sections.map((section, index) => (
              <section
                key={section.title}
                id={`policy-section-${index + 1}`}
                className="mt-9 scroll-mt-28 border-b border-slate-100 pb-8 last:border-0"
              >
                <h2 className="text-xl font-semibold text-brand-dark">
                  {index + 1}. {section.title}
                </h2>

                <div className="mt-4 space-y-4">
                  {section.paragraphs.map((paragraph, i) => (
                    <p
                      key={i}
                      className="text-sm leading-8 text-slate-600"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}

            <div className="mt-6 rounded-2xl bg-emerald-50 p-6">
              <h3 className="font-semibold text-brand-primary">
                Have questions about this policy?
              </h3>

              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
              >
                Contact Us
                <ArrowRight size={17} />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
