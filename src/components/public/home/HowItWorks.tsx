"use client";

import { useState } from "react";
import Link from "next/link";

import {
  UserRound,
  Building2,
  ArrowRight,
  Route,
} from "lucide-react";

import {
  jobSeekerSteps,
  employerSteps,
} from "@/constants/howItWorks";

type UserType = "job-seeker" | "employer";

export default function HowItWorks() {
  const [activeTab, setActiveTab] =
    useState<UserType>("job-seeker");

  const isJobSeeker = activeTab === "job-seeker";

  const steps = isJobSeeker
    ? jobSeekerSteps
    : employerSteps;

  return (
    <section className="bg-white py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mx-auto max-w-3xl text-center">

          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-brand-secondary">

            <Route size={16} />

            YOUR JOURNEY STARTS HERE

          </div>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">

            How{" "}

            <span className="text-brand-secondary">
              D5 Connect
            </span>{" "}

            Works

          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

            Whether you are looking for your next
            healthcare opportunity or searching for
            qualified professionals, getting started
            is simple.

          </p>

        </div>

        {/* Workflow Switcher */}

        <div className="mt-9 flex justify-center">

          <div className="inline-flex w-full max-w-md gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1.5">

            <button
              type="button"
              onClick={() => setActiveTab("job-seeker")}
              aria-pressed={isJobSeeker}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-300 ${
                isJobSeeker
                  ? "bg-brand-primary text-white shadow-sm"
                  : "text-slate-600 hover:bg-white hover:text-brand-primary"
              }`}
            >

              <UserRound size={18} />

              For Job Seekers

            </button>

            <button
              type="button"
              onClick={() => setActiveTab("employer")}
              aria-pressed={!isJobSeeker}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-300 ${
                !isJobSeeker
                  ? "bg-brand-primary text-white shadow-sm"
                  : "text-slate-600 hover:bg-white hover:text-brand-primary"
              }`}
            >

              <Building2 size={18} />

              For Employers

            </button>

          </div>

        </div>

        {/* Workflow Cards */}

        <div className="relative mt-14">

          {/* Desktop Connecting Line */}

          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-10 hidden border-t-2 border-dashed border-emerald-200 lg:block"
          />

          <div className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">

            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={`${activeTab}-${step.id}`}
                  className="group flex flex-col items-center text-center"
                >

                  {/* Step Icon */}

                  <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-brand-secondary ring-8 ring-white transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-brand-primary group-hover:text-white">

                    <Icon
                      size={32}
                      strokeWidth={1.7}
                    />

                    {/* Step Number */}

                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-brand-primary text-xs font-bold text-white">

                      {step.id}

                    </span>

                  </div>

                  {/* Step Content */}

                  <div className="mt-7">

                    <p className="text-xs font-bold uppercase tracking-widest text-brand-secondary">

                      Step 0{step.id}

                    </p>

                    <h3 className="mt-3 text-lg font-bold text-brand-dark">

                      {step.title}

                    </h3>

                    <p className="mt-3 max-w-xs text-sm leading-7 text-slate-500">

                      {step.description}

                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* Bottom CTA */}

        <div className="mt-14 text-center">

          <Link
            href={
              isJobSeeker
                ? "/register?role=job-seeker"
                : "/register?role=employer"
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            {isJobSeeker
              ? "Start Your Career Journey"
              : "Start Hiring Talent"}

            <ArrowRight size={18} />

          </Link>

          <p className="mt-4 text-sm text-slate-500">

            {isJobSeeker
              ? "Discover opportunities. Build your future."
              : "Find qualified talent. Build stronger healthcare teams."}

          </p>

        </div>

      </div>

    </section>
  );
}