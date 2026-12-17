
"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowUpRight,
  ArrowRight,
  Search,
  MapPin,
  BriefcaseBusiness,
  ChevronDown,
  ShieldCheck,
  HeartPulse,
  UsersRound,
} from "lucide-react";

const heroImage =
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=90";

const popularSearches = [
  "Nurse",
  "Doctor",
  "Pharmacist",
  "Lab Technician",
  "Physiotherapist",
];

const jobTypes = [
  { label: "All Job Types", value: "" },
  { label: "Full Time", value: "FULL_TIME" },
  { label: "Part Time", value: "PART_TIME" },
  { label: "Contract", value: "CONTRACT" },
  { label: "Locum", value: "LOCUM" },
];

const highlights = [
  {
    icon: ShieldCheck,
    title: "Credential Verification",
    description: "Recruitment built around trust",
  },
  {
    icon: HeartPulse,
    title: "Healthcare Focused",
    description: "Dedicated to healthcare careers",
  },
  {
    icon: UsersRound,
    title: "Professional Network",
    description: "Connect with the right people",
  },
];

export default function HeroSection() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");

  function handleSearch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    if (jobType) {
      params.set("jobType", jobType);
    }

    const query = params.toString();

    router.push(
      query ? `/jobs?${query}` : "/jobs"
    );
  }

  return (
    <section className="overflow-hidden bg-[#f7f9f6]">

      <div className="mx-auto max-w-[1440px] px-5 pt-10 sm:px-8 lg:px-12 lg:pt-16">

        {/* Main Hero */}

        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">

          {/* Left Content */}

          <div className="py-4 lg:pb-20 lg:pt-10">

            {/* Eyebrow */}

            <div className="flex items-center gap-2.5">

              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className="text-[10px] font-semibold tracking-[0.18em] text-emerald-800 sm:text-xs">

                THE FUTURE OF HEALTHCARE RECRUITMENT

              </span>

            </div>

            {/* Main Heading */}

            <h1 className="mt-7 text-[44px] font-semibold leading-[1.08] tracking-[-0.055em] text-[#142d25] sm:text-6xl lg:text-[64px] xl:text-[80px]">

              Better careers.

              <span className="mt-1 block text-brand-secondary">

                Better healthcare.

              </span>

            </h1>

            {/* Description */}

            <p className="mt-7 max-w-lg text-base leading-[1.9] text-slate-600 sm:text-lg">

              Connecting exceptional healthcare
              professionals with organisations that
              make a difference. Discover your next
              opportunity with D5 Connect.

            </p>

            {/* CTA Buttons */}

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">

              <Link
                href="/jobs"
                className="group inline-flex items-center gap-4 rounded-full bg-brand-primary px-7 py-4 text-sm font-semibold text-white transition-all duration-300 hover:bg-brand-secondary"
              >

                Find your next job

                <ArrowUpRight
                  size={19}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />

              </Link>

              <Link
                href="/register?role=employer"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-secondary"
              >

                For employers

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />

              </Link>

            </div>

            {/* Supporting Text */}

            <div className="mt-10 flex items-center gap-3 border-t border-emerald-900/10 pt-6">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-brand-primary">

                <HeartPulse size={21} />

              </div>

              <p className="max-w-xs text-xs leading-6 text-slate-500">

                Built for healthcare professionals.
                Designed for meaningful careers.

              </p>

            </div>

          </div>

          {/* Right Image */}

          <div className="relative">

            <div className="relative h-[360px] overflow-hidden rounded-[28px] bg-emerald-100 sm:h-[460px] lg:h-[580px] lg:rounded-[40px]">

              <Image
                src={heroImage}
                alt="Healthcare professional in a modern clinical environment"
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-[center_30%]"
              />

              {/* Subtle Image Overlay */}

              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />

              {/* Image Caption */}

              <div className="absolute bottom-10 left-7 right-7 lg:bottom-24 lg:left-10 lg:right-10">

                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/80 sm:text-xs">

                  PURPOSE-DRIVEN CAREERS

                </p>

                <h2 className="mt-3 max-w-sm text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl">

                  Your expertise deserves
                  the right opportunity.

                </h2>

              </div>

              {/* Decorative Image Label */}

              <div className="absolute right-5 top-5 flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2.5 backdrop-blur-md">

                <span className="h-2 w-2 rounded-full bg-emerald-300" />

                <span className="text-xs font-medium text-white">

                  D5 Connect

                </span>

              </div>

            </div>

          </div>

        </div>

        {/* Floating Job Search Bar */}

        <div className="relative z-10 mt-7 lg:-mt-14">

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_15px_60px_rgba(15,23,42,0.08)] sm:p-5 lg:rounded-[24px]">

            <form
              onSubmit={handleSearch}
              className="grid gap-3 lg:grid-cols-[1.3fr_1fr_0.9fr_auto] lg:items-center"
            >

              {/* Job Title */}

              <div className="flex items-center gap-4 rounded-xl border border-slate-200 px-4 lg:rounded-none lg:border-0 lg:border-r lg:px-5">

                <Search
                  size={23}
                  strokeWidth={1.7}
                  className="shrink-0 text-brand-secondary"
                />

                <div className="min-w-0 flex-1 py-3">

                  <label
                    htmlFor="hero-search"
                    className="block text-xs font-semibold text-brand-dark"
                  >

                    What

                  </label>

                  <input
                    id="hero-search"
                    type="search"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Job title or specialty"
                    className="mt-1 w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-emerald-500"
                  />

                </div>

              </div>

              {/* Location */}

              <div className="flex items-center gap-4 rounded-xl border border-slate-200 px-4 lg:rounded-none lg:border-0 lg:border-r lg:px-5">

                <MapPin
                  size={23}
                  strokeWidth={1.7}
                  className="shrink-0 text-brand-secondary"
                />

                <div className="min-w-0 flex-1 py-3">

                  <label
                    htmlFor="hero-location"
                    className="block text-xs font-semibold text-brand-dark"
                  >

                    Where

                  </label>

                  <input
                    id="hero-location"
                    type="search"
                    value={location}
                    onChange={(event) =>
                      setLocation(event.target.value)
                    }
                    placeholder="City or location"
                    className="mt-1 w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-emerald-500"
                  />

                </div>

              </div>

              {/* Employment Type */}

              <div className="flex items-center gap-4 rounded-xl border border-slate-200 px-4 lg:border-0 lg:px-5">

                <BriefcaseBusiness
                  size={23}
                  strokeWidth={1.7}
                  className="shrink-0 text-brand-secondary"
                />

                <div className="relative min-w-0 flex-1 py-3">

                  <label
                    htmlFor="hero-job-type"
                    className="block text-xs font-semibold text-brand-dark"
                  >

                    Employment Type

                  </label>

                  <select
                    id="hero-job-type"
                    value={jobType}
                    onChange={(event) =>
                      setJobType(event.target.value)
                    }
                    className="mt-1 w-full cursor-pointer appearance-none bg-transparent pr-5 text-sm text-slate-600 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >

                    {jobTypes.map((type) => (
                      <option
                        key={type.value}
                        value={type.value}
                      >

                        {type.label}

                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute bottom-3.5 right-0 text-slate-400"
                  />

                </div>

              </div>

              {/* Search Button */}

              <button
                type="submit"
                className="group flex min-h-16 items-center justify-center gap-3 rounded-xl bg-brand-primary px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary lg:rounded-2xl"
              >

                Search Jobs

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />

              </button>

            </form>

          </div>

          {/* Popular Searches */}

          <div className="mt-6 flex flex-wrap items-center gap-2.5">

            <span className="mr-1 text-xs font-medium text-slate-500">

              Popular searches:

            </span>

            {popularSearches.map((keyword) => (
              <Link
                key={keyword}
                href={`/jobs?search=${encodeURIComponent(
                  keyword
                )}`}
                className="rounded-full border border-emerald-900/10 bg-white/50 px-4 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-brand-primary"
              >

                {keyword}

              </Link>
            ))}

          </div>

        </div>

        {/* Bottom Highlights */}

        <div className="mt-12 grid gap-7 border-t border-emerald-900/10 py-9 sm:grid-cols-3 lg:mt-14 lg:py-10">

          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-4 sm:justify-center"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-emerald-900/10 bg-white text-brand-secondary">

                  <Icon
                    size={23}
                    strokeWidth={1.6}
                  />

                </div>

                <div>

                  <h3 className="text-sm font-semibold text-[#142d25]">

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

      </div>

    </section>
  );
}
