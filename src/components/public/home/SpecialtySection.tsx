import Link from "next/link";

import {
  Stethoscope,
  HeartPulse,
  UsersRound,
  Pill,
  Microscope,
  BriefcaseMedical,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

const defaultSpecialties = [
  {
    name: "Doctors",
    slug: "doctors",
    description: "Physicians and specialists",
    icon: Stethoscope,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    name: "Nursing",
    slug: "nursing",
    description: "Nurses and care professionals",
    icon: HeartPulse,
    color: "bg-blue-50 text-blue-700",
  },
  {
    name: "Allied Health",
    slug: "allied-health",
    description: "Therapists and healthcare support",
    icon: UsersRound,
    color: "bg-violet-50 text-violet-700",
  },
  {
    name: "Pharmacy",
    slug: "pharmacy",
    description: "Pharmacists and pharmacy staff",
    icon: Pill,
    color: "bg-amber-50 text-amber-700",
  },
  {
    name: "Laboratory",
    slug: "laboratory",
    description: "Diagnostics and lab professionals",
    icon: Microscope,
    color: "bg-cyan-50 text-cyan-700",
  },
  {
    name: "Administration",
    slug: "administration",
    description: "Healthcare management roles",
    icon: BriefcaseMedical,
    color: "bg-rose-50 text-rose-700",
  },
];

export default function SpecialtySection({
  specialties: dynamicSpecialties = [],
}: {
  specialties?: Array<{ id: string; name: string; slug: string }>;
}) {
  const items =
    dynamicSpecialties.length > 0
      ? dynamicSpecialties.slice(0, 6).map((item, idx) => {
          const preset = defaultSpecialties[idx % defaultSpecialties.length];
          return {
            name: item.name,
            slug: item.slug,
            description: `Browse ${item.name} healthcare openings`,
            icon: preset.icon,
            color: preset.color,
          };
        })
      : defaultSpecialties;
  return (
    <section className="bg-white py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Heading */}

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
              Explore Opportunities
            </span>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
              Browse by Specialty
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Find opportunities that match your expertise
              and healthcare career goals.
            </p>

          </div>

          <Link
            href="/jobs"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-primary transition-colors hover:text-brand-secondary"
          >
            Explore all jobs
            <ArrowRight size={18} />
          </Link>

        </div>

        {/* Specialty Cards */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {items.map((specialty) => {
            const Icon = specialty.icon;

            return (
              <Link
                key={specialty.slug}
                href={`/jobs?specialty=${encodeURIComponent(specialty.name)}`}
                className="group relative flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-950/5"
              >

                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${specialty.color}`}
                >
                  <Icon size={27} strokeWidth={1.8} />
                </div>

                <div className="flex-1 pr-4">

                  <h3 className="text-base font-bold text-brand-dark group-hover:text-brand-primary">
                    {specialty.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {specialty.description}
                  </p>

                  <span className="mt-4 inline-block text-xs font-semibold text-brand-secondary">
                    Explore jobs
                  </span>

                </div>

                <ArrowUpRight
                  size={19}
                  className="absolute right-5 top-6 text-slate-400 transition-colors group-hover:text-brand-primary"
                />

              </Link>
            );
          })}

        </div>

      </div>

    </section>
  );
}