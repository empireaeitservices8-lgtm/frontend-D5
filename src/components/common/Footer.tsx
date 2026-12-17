import Link from "next/link";

import {
  ArrowUpRight,
  HeartPulse,
  Mail,
  Globe,
} from "lucide-react";

import {
  footerLinkGroups,
  socialLinks,
} from "@/constants/footerLinks";

import CopyrightYear from "@/components/common/CopyrightYear";

export default function Footer() {
  return (
    <footer className="bg-[#022c22] text-white">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Main Footer */}

        <div className="grid grid-cols-1 gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] lg:gap-8 lg:py-16">

          {/* Brand Information */}

          <div className="sm:col-span-2 lg:col-span-1">

            {/* Logo */}

            <Link
              href="/"
              className="inline-flex items-center gap-3"
            >

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-xl font-extrabold text-brand-primary">
                D5
              </div>

              <div>

                <span className="block text-xl font-bold tracking-tight text-white">
                  D5 Connect
                </span>

                <span className="block text-[10px] font-semibold tracking-[0.2em] text-emerald-200">
                  THE TALENT HUNTER
                </span>

              </div>

            </Link>

            {/* Brand Description */}

            <p className="mt-6 max-w-sm text-sm leading-7 text-emerald-100/65">

              Connecting healthcare professionals
              with meaningful career opportunities
              and helping healthcare organisations
              discover qualified talent.

            </p>

            {/* Contact Link */}

            <div className="mt-6">

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-sm text-emerald-100/80 transition-colors hover:text-white"
              >

                <Mail size={17} />

                Get in Touch

                <ArrowUpRight size={14} />

              </Link>

            </div>

            {/* Social Media Links */}

            {socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-3">

                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-emerald-100 transition-colors hover:bg-white/15"
                  >

                    <Globe size={15} />

                    {social.label}

                  </a>
                ))}

              </div>
            )}

          </div>

          {/* Footer Navigation Groups */}

          {footerLinkGroups.map((group) => (
            <div key={group.title}>

              <h3 className="text-sm font-bold text-white">
                {group.title}
              </h3>

              <ul className="mt-5 space-y-3.5">

                {group.links.map((link) => (
                  <li key={link.label}>

                    <Link
                      href={link.href}
                      className="inline-block text-sm leading-6 text-emerald-100/65 transition-colors duration-200 hover:text-white"
                    >
                      {link.label}
                    </Link>

                  </li>
                ))}

              </ul>

            </div>
          ))}

        </div>

        {/* Brand Mission Strip */}

        <div className="flex flex-col justify-between gap-5 border-t border-white/10 py-7 sm:flex-row sm:items-center">

          <div className="flex items-center gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-300">

              <HeartPulse
                size={26}
                strokeWidth={1.7}
              />

            </div>

            <div>

              <h3 className="text-sm font-semibold text-white">

                Better Talent. Better Healthcare.

              </h3>

              <p className="mt-1 text-xs leading-5 text-emerald-100/60">

                Building a stronger healthcare
                community through meaningful
                professional connections.

              </p>

            </div>

          </div>

          <Link
            href="/register"
            className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
          >

            Join D5 Connect

            <ArrowUpRight size={17} />

          </Link>

        </div>

        {/* Copyright Section */}

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-center sm:flex-row sm:text-left">

          <p className="text-xs text-emerald-100/55">

            © <CopyrightYear /> D5 Connect.
            All rights reserved.

          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">

            <Link
              href="/privacy-policy"
              className="text-xs text-emerald-100/55 transition-colors hover:text-white"
            >
              Privacy
            </Link>

            <Link
              href="/terms-and-conditions"
              className="text-xs text-emerald-100/55 transition-colors hover:text-white"
            >
              Terms
            </Link>

            <Link
              href="/cookie-policy"
              className="text-xs text-emerald-100/55 transition-colors hover:text-white"
            >
              Cookies
            </Link>

          </div>

        </div>

      </div>

    </footer>
  );
}