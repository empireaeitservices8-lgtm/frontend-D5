
import Image from "next/image";
import Link from "next/link";

import {
  ArrowUpRight,
  ArrowRight,
  HeartPulse,
  ShieldCheck,
  UsersRound,
  Target,
  Eye,
  GraduationCap,
  Building2,
  BriefcaseBusiness,
} from "lucide-react";

import PageHeader from "./PageHeader";

const values = [
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description:
      "Promoting responsible recruitment and transparent professional opportunities.",
  },
  {
    icon: HeartPulse,
    title: "Healthcare First",
    description:
      "A platform designed around the unique needs of the healthcare industry.",
  },
  {
    icon: UsersRound,
    title: "Meaningful Connections",
    description:
      "Connecting healthcare talent with organisations that value their expertise.",
  },
  {
    icon: GraduationCap,
    title: "Continuous Growth",
    description:
      "Supporting professional development and lifelong learning.",
  },
];

const audiences = [
  {
    icon: BriefcaseBusiness,
    title: "Healthcare Professionals",
    description:
      "Discover relevant jobs, build your professional profile and explore new career opportunities.",
    href: "/jobs",
    button: "Explore Jobs",
  },
  {
    icon: Building2,
    title: "Healthcare Employers",
    description:
      "Discover qualified healthcare talent, publish job opportunities and manage recruitment.",
    href: "/register?role=employer",
    button: "Hire Talent",
  },
  {
    icon: GraduationCap,
    title: "Students & Graduates",
    description:
      "Explore career resources, professional events and opportunities to begin your healthcare journey.",
    href: "/events",
    button: "Explore Opportunities",
  },
];

export default function AboutContent() {
  return (
    <div className="bg-[#f7f9f6]">
      <PageHeader
        eyebrow="ABOUT D5 CONNECT"
        title="Connecting talent."
        highlight="Transforming healthcare."
        description="Building meaningful connections between healthcare professionals and organisations through a dedicated recruitment and professional development platform."
        breadcrumb="About Us"
      />

      {/* Our Story */}

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
        <div className="relative h-[350px] overflow-hidden rounded-[32px] bg-emerald-100 lg:h-[480px]">
          <Image
            src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=85"
            alt="Healthcare professionals working together"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div>
          <span className="text-xs font-semibold tracking-widest text-brand-secondary">
            OUR PURPOSE
          </span>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-brand-dark sm:text-4xl">
            A better way to connect healthcare talent.
          </h2>

          <div className="mt-6 space-y-5 text-base leading-8 text-slate-600">
            <p>
              D5 Connect — The Talent Hunter — is a dedicated
              healthcare recruitment and professional networking
              platform designed to bring healthcare professionals
              and employers together.
            </p>

            <p>
              Our goal is to simplify healthcare recruitment,
              improve access to career opportunities and support
              professional development across the healthcare industry.
            </p>

            <p>
              From discovering job opportunities to finding
              qualified talent, D5 Connect aims to create a
              connected healthcare employment ecosystem.
            </p>
          </div>

          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-brand-primary px-6 py-4 text-sm font-semibold text-white hover:bg-brand-secondary"
          >
            Join D5 Connect
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* Mission and Vision */}

      <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-16 sm:px-8 md:grid-cols-2">
        {[
          {
            icon: Target,
            title: "Our Mission",
            description:
              "To simplify healthcare recruitment by connecting qualified professionals with relevant opportunities through an accessible and trustworthy digital platform.",
          },
          {
            icon: Eye,
            title: "Our Vision",
            description:
              "To build a connected healthcare talent ecosystem that supports professional growth, responsible recruitment and meaningful career opportunities.",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-3xl border border-emerald-100 bg-white p-8 sm:p-10"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-brand-primary">
                <Icon size={28} />
              </div>

              <h2 className="mt-6 text-2xl font-semibold text-brand-dark">
                {item.title}
              </h2>

              <p className="mt-4 leading-8 text-slate-600">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Core Values */}

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold tracking-widest text-brand-secondary">
              WHAT DRIVES US
            </span>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-brand-dark sm:text-4xl">
              Our core values
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="rounded-2xl border border-slate-200 p-6 transition-shadow hover:shadow-md"
                >
                  <Icon size={30} className="text-brand-secondary" />

                  <h3 className="mt-6 text-lg font-semibold text-brand-dark">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who We Serve */}

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="text-center">
          <span className="text-xs font-semibold tracking-widest text-brand-secondary">
            BUILT FOR HEALTHCARE
          </span>

          <h2 className="mt-4 text-3xl font-semibold text-brand-dark sm:text-4xl">
            Who we serve
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {audiences.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="flex flex-col rounded-3xl border border-slate-200 bg-white p-8"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-brand-secondary">
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-xl font-semibold text-brand-dark">
                  {item.title}
                </h3>

                <p className="mt-4 flex-1 text-sm leading-7 text-slate-600">
                  {item.description}
                </p>

                <Link
                  href={item.href}
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
                >
                  {item.button}
                  <ArrowRight size={17} />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* CTA */}

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <div className="rounded-3xl bg-brand-primary p-10 text-center text-white lg:p-16">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Be part of the future of healthcare recruitment.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-emerald-100">
            Discover opportunities, build professional connections
            and take the next step in your healthcare journey.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-brand-primary hover:bg-emerald-100"
          >
            Get Started
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
