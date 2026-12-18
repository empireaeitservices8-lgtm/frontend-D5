import Link from "next/link";

import {
  UserRound,
  SquarePlus,
  UsersRound,
  FileText,
  Search,
  Briefcase,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

const defaultSpecialties = [
  {
    name: "Doctors",
    slug: "doctors",
    description: "Physicians and specialists",
    icon: UserRound,
    color: "bg-emerald-700 text-white shadow-sm",
  },
  {
    name: "Nursing",
    slug: "nursing",
    description: "Nurses and care professionals",
    icon: SquarePlus,
    color: "bg-blue-700 text-white shadow-sm",
  },
  {
    name: "Allied Health",
    slug: "allied-health",
    description: "Therapists and healthcare support",
    icon: UsersRound,
    color: "bg-emerald-700 text-white shadow-sm",
  },
  {
    name: "Pharmacy",
    slug: "pharmacy",
    description: "Pharmacists and pharmacy staff",
    icon: FileText,
    color: "bg-blue-700 text-white shadow-sm",
  },
  {
    name: "Laboratory",
    slug: "laboratory",
    description: "Diagnostics and lab professionals",
    icon: Search,
    color: "bg-emerald-700 text-white shadow-sm",
  },
  {
    name: "Administration",
    slug: "administration",
    description: "Healthcare management roles",
    icon: Briefcase,
    color: "bg-blue-700 text-white shadow-sm",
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
          const normalizedSlug = item.slug?.trim().toLowerCase();
          const normalizedName = item.name?.trim().toLowerCase();
          const matchedPreset = defaultSpecialties.find(
            (p) =>
              p.slug === normalizedSlug ||
              p.name.toLowerCase() === normalizedName
          );
          const preset =
            matchedPreset ||
            defaultSpecialties[idx % defaultSpecialties.length];
          return {
            name: item.name,
            slug: item.slug,
            description: matchedPreset
              ? matchedPreset.description
              : `Browse ${item.name} healthcare openings`,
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
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${specialty.color}`}
                >
                  <Icon size={24} strokeWidth={2} />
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