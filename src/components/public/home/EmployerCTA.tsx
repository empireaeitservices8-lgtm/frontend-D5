import Link from "next/link";

import {
  Building2,
  ShieldCheck,
  Target,
  ClipboardList,
  UsersRound,
  ArrowRight,
  HeartPulse,
  CheckCircle2,
  Search,
  UserRoundCheck,
} from "lucide-react";

const employerBenefits = [
  {
    icon: ShieldCheck,
    title: "Verified Professionals",
    description: "Discover credential-verified healthcare talent.",
  },
  {
    icon: Target,
    title: "Targeted Talent Search",
    description: "Find candidates who match your requirements.",
  },
  {
    icon: ClipboardList,
    title: "Simplified Job Posting",
    description: "Publish and manage healthcare vacancies.",
  },
  {
    icon: UsersRound,
    title: "Candidate Management",
    description: "Review, shortlist and manage applicants.",
  },
];

export default function EmployerCTA() {
  return (
    <section className="bg-brand-background py-16 lg:py-20">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] via-[#065f46] to-[#047857] px-6 py-12 sm:px-10 lg:px-14 lg:py-16">

          {/* Decorative Background */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl"
          />

          {/* Main Content */}

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">

            {/* Left Content */}

            <div>

              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-emerald-100">

                <Building2 size={16} />

                BUILT FOR HEALTHCARE EMPLOYERS

              </div>

              {/* Heading */}

              <h2 className="mt-6 max-w-xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">

                Build Your Dream{" "}

                <span className="text-emerald-200">
                  Healthcare Team.
                </span>

              </h2>

              {/* Description */}

              <p className="mt-5 max-w-xl text-sm leading-7 text-emerald-100/90 sm:text-base">

                Find qualified healthcare professionals,
                simplify your recruitment process and
                build stronger healthcare teams with
                D5 Connect — a recruitment platform
                designed for the healthcare industry.

              </p>

              {/* Employer Benefits */}

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

                {employerBenefits.map((benefit) => {
                  const Icon = benefit.icon;

                  return (
                    <div
                      key={benefit.title}
                      className="flex items-start gap-3"
                    >

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-emerald-200">

                        <Icon
                          size={21}
                          strokeWidth={1.8}
                        />

                      </div>

                      <div>

                        <h3 className="text-sm font-semibold text-white">
                          {benefit.title}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-emerald-100/80">
                          {benefit.description}
                        </p>

                      </div>

                    </div>
                  );
                })}

              </div>

              {/* CTA Buttons */}

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">

                <Link
                  href="/register?role=employer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-brand-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-50"
                >

                  Register as Employer

                  <ArrowRight size={18} />

                </Link>

                <Link
                  href="/plans"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >

                  Explore Recruitment Plans

                </Link>

              </div>

              <p className="mt-5 text-xs leading-6 text-emerald-100/80">

                Designed for hospitals, clinics,
                diagnostic centres and healthcare
                organisations.

              </p>

            </div>

            {/* Right Content - Recruitment Illustration */}

            <div className="relative mx-auto w-full max-w-md">

              <div className="rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md sm:p-7">

                {/* Illustration Header */}

                <div className="flex items-center gap-3">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-brand-primary">

                    <Building2 size={25} />

                  </div>

                  <div>

                    <h3 className="font-bold text-white">
                      Healthcare Recruitment
                    </h3>

                    <p className="mt-1 text-xs text-emerald-100">
                      Your hiring journey
                    </p>

                  </div>

                </div>

                {/* Recruitment Steps */}

                <div className="mt-7 space-y-3">

                  {/* Step 1 */}

                  <div className="flex items-center gap-3 rounded-xl bg-white p-4">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">

                      <ClipboardList size={22} />

                    </div>

                    <div className="flex-1">

                      <h4 className="text-sm font-bold text-brand-dark">
                        Post a Job
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        Define your hiring requirements
                      </p>

                    </div>

                    <CheckCircle2
                      size={20}
                      className="shrink-0 text-emerald-600"
                    />

                  </div>

                  {/* Step 2 */}

                  <div className="flex items-center gap-3 rounded-xl bg-white p-4">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">

                      <Search size={22} />

                    </div>

                    <div className="flex-1">

                      <h4 className="text-sm font-bold text-brand-dark">
                        Discover Candidates
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        Explore professional profiles
                      </p>

                    </div>

                    <CheckCircle2
                      size={20}
                      className="shrink-0 text-emerald-600"
                    />

                  </div>

                  {/* Step 3 */}

                  <div className="flex items-center gap-3 rounded-xl bg-white p-4">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700">

                      <UserRoundCheck size={22} />

                    </div>

                    <div className="flex-1">

                      <h4 className="text-sm font-bold text-brand-dark">
                        Hire the Right Talent
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        Build your healthcare team
                      </p>

                    </div>

                    <CheckCircle2
                      size={20}
                      className="shrink-0 text-emerald-600"
                    />

                  </div>

                </div>

                {/* Bottom Illustration Content */}

                <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/15 bg-emerald-950/20 p-4">

                  <HeartPulse
                    size={30}
                    className="shrink-0 text-emerald-200"
                  />

                  <div>

                    <p className="text-sm font-semibold text-white">

                      Better Talent. Better Healthcare.

                    </p>

                    <p className="mt-1 text-xs leading-5 text-emerald-100">

                      Connecting the right people with
                      the right opportunities.

                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}