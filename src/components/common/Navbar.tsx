
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Menu,
  X,
  ArrowRight,
  LogIn,
  UserRoundPlus,
  LayoutDashboard,
} from "lucide-react";

import BrandLogo from "@/components/common/BrandLogo";
import { useAuth } from "@/contexts/AuthContext";
import { dashboardRoutes } from "@/types/auth";

const navigationLinks = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Jobs",
    href: "/jobs",
  },
  {
    label: "Professionals",
    href: "/professionals",
  },
  {
    label: "Employers",
    href: "/employers",
  },
  {
    label: "News",
    href: "/news",
  },
  {
    label: "Events & Courses",
    href: "/events",
  },
  {
    label: "Plans",
    href: "/plans",
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  // Check the currently active navigation link

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  // Close mobile navigation

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">

      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-8"
      >

        {/* Logo */}

        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center"
        >
          <BrandLogo size="md" variant="light" priority />
        </Link>

        {/* Desktop Navigation */}

        <div className="hidden items-center gap-5 xl:flex 2xl:gap-7">

          {navigationLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={
                  active ? "page" : undefined
                }
                className={`relative whitespace-nowrap py-7 text-sm font-medium transition-colors ${
                  active
                    ? "font-semibold text-brand-secondary"
                    : "text-slate-600 hover:text-brand-primary"
                }`}
              >

                {link.label}

                {active && (
                  <span className="absolute bottom-3 left-0 h-0.5 w-full rounded-full bg-brand-secondary" />
                )}

              </Link>
            );
          })}

        </div>

        {/* Desktop Authentication Buttons */}

        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          {user ? (
            <Link
              href={dashboardRoutes[user.role]}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
            >
              <LayoutDashboard size={16} />
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-5 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-emerald-50"
              >
                <LogIn size={16} />
                Login
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
              >
                Register
                <ArrowRight size={16} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}

        <button
          type="button"
          aria-label={
            mobileMenuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() =>
            setMobileMenuOpen((previous) => !previous)
          }
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-brand-primary transition-colors hover:bg-emerald-50 xl:hidden"
        >

          {mobileMenuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}

        </button>

      </nav>

      {/* Mobile Navigation */}

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-80px)] overflow-y-auto border-t border-slate-200 bg-white shadow-lg xl:hidden"
        >

          <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8">

            {/* Mobile Navigation Links */}

            <div className="space-y-1">

              {navigationLinks.map((link) => {
                const active = isActive(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileMenu}
                    aria-current={
                      active ? "page" : undefined
                    }
                    className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-emerald-50 font-semibold text-brand-primary"
                        : "text-slate-600 hover:bg-slate-50 hover:text-brand-primary"
                    }`}
                  >

                    {link.label}

                    {active && (
                      <span className="h-2 w-2 rounded-full bg-brand-secondary" />
                    )}

                  </Link>
                );
              })}

            </div>

            {/* Mobile Authentication Buttons */}

            <div className="mt-5 grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-2">
              {user ? (
                <Link
                  href={dashboardRoutes[user.role]}
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary sm:col-span-2"
                >
                  <LayoutDashboard size={18} />
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-5 py-3.5 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
                  >
                    <LogIn size={18} />
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
                  >
                    <UserRoundPlus size={18} />
                    Register
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Employer CTA */}

            <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

              <h3 className="text-sm font-bold text-brand-primary">

                Looking to Hire?

              </h3>

              <p className="mt-2 text-xs leading-6 text-slate-600">

                Discover qualified healthcare professionals
                and find the right talent for your organisation.

              </p>

              <Link
                href="/register?role=employer"
                onClick={closeMobileMenu}
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
              >

                Register as Employer

                <ArrowRight size={16} />

              </Link>

            </div>

          </div>

        </div>
      )}

    </header>
  );
}
