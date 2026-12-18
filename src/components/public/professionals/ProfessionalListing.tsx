
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import Link from "next/link";

import {
  UsersRound,
  BadgeCheck,
  BriefcaseBusiness,
  SlidersHorizontal,
  SearchX,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
} from "lucide-react";

import ProfessionalCard from "@/components/public/professionals/ProfessionalCard";

import ProfessionalSearchBar from "@/components/public/professionals/ProfessionalSearchBar";

import ProfessionalFilters from "@/components/public/professionals/ProfessionalFilters";

import { publicService } from "@/services/publicService";
import PublicFetchBanner from "@/components/common/PublicFetchBanner";
import type { Professional } from "@/types/professional";

import {
  professionalSortOptions,
} from "@/constants/professionalFilters";

import {
  defaultProfessionalFilters,
  type ProfessionalFilterValues,
  type ProfessionalSortOption,
} from "@/types/professionalFilters";

const PAGE_SIZE = 6;

export default function ProfessionalListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    publicService
      .listProfessionals({ limit: 50 })
      .then((res) => {
        if (!active) return;
        setProfessionals(res.items as unknown as Professional[]);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load healthcare professionals right now."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const specialties = useMemo(
    () =>
      Array.from(
        new Set(
          professionals
            .map((professional) => professional.specialty)
            .filter(Boolean)
        )
      ).sort(),
    [professionals]
  );

  const qualifications = useMemo(
    () =>
      Array.from(
        new Set(
          professionals.flatMap((professional) =>
            professional.qualification
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean)
          )
        )
      ).sort(),
    [professionals]
  );

  // Read filters from URL

  const initialFilters: ProfessionalFilterValues = {
    search: searchParams.get("search") ?? "",
    location: searchParams.get("location") ?? "",
    specialty: searchParams.get("specialty") ?? "",
    qualification:
      searchParams.get("qualification") ?? "",
    minExperience:
      searchParams.get("minExperience") ?? "",
    availability:
      searchParams.get("availability") ?? "",
    minRating:
      searchParams.get("minRating") ?? "",
    verifiedOnly:
      searchParams.get("verifiedOnly") === "true",
  };

  const [filters, setFilters] =
    useState<ProfessionalFilterValues>(
      initialFilters
    );

  const [searchDraft, setSearchDraft] =
    useState<ProfessionalFilterValues>(
      initialFilters
    );

  const [sortBy, setSortBy] =
    useState<ProfessionalSortOption>(
      "HIGHEST_RATED"
    );

  const [page, setPage] = useState(1);

  const [showMobileFilters, setShowMobileFilters] =
    useState(false);

  // Update filters and URL

  function updateFilters(
    next: ProfessionalFilterValues
  ) {
    setFilters(next);
    setPage(1);

    const params = new URLSearchParams();

    Object.entries(next).forEach(([key, value]) => {
      if (value !== "" && value !== false) {
        params.set(key, String(value));
      }
    });

    const query = params.toString();

    router.replace(
      query
        ? `/professionals?${query}`
        : "/professionals",
      { scroll: false }
    );
  }

  // Search handler

  function handleSearch() {
    updateFilters({
      ...filters,
      search: searchDraft.search,
      location: searchDraft.location,
    });
  }

  // Reset filters

  function resetFilters() {
    setSearchDraft(defaultProfessionalFilters);
    updateFilters(defaultProfessionalFilters);
    setSortBy("HIGHEST_RATED");
  }

  // Filter professionals

  const filteredProfessionals = useMemo(() => {
    const keyword = filters.search
      .trim()
      .toLowerCase();

    const location = filters.location
      .trim()
      .toLowerCase();

    const results = professionals.filter(
      (professional) => {
        const searchableText = [
          professional.fullName,
          professional.designation,
          professional.specialty,
          professional.qualification,
          professional.location,
          ...professional.skills,
        ]
          .join(" ")
          .toLowerCase();

        // Keyword filter

        if (
          keyword &&
          !searchableText.includes(keyword)
        ) {
          return false;
        }

        // Location filter

        if (
          location &&
          !professional.location
            .toLowerCase()
            .includes(location)
        ) {
          return false;
        }

        // Specialty filter

        if (
          filters.specialty &&
          professional.specialty !== filters.specialty
        ) {
          return false;
        }

        // Qualification filter

        const professionalQualifications =
          professional.qualification
            .split(",")
            .map((value) =>
              value.trim().toLowerCase()
            );

        if (
          filters.qualification &&
          !professionalQualifications.includes(
            filters.qualification.toLowerCase()
          )
        ) {
          return false;
        }

        // Experience filter

        if (
          filters.minExperience &&
          professional.experienceYears <
            Number(filters.minExperience)
        ) {
          return false;
        }

        // Availability filter

        if (
          filters.availability &&
          professional.availability !==
            filters.availability
        ) {
          return false;
        }

        // Rating filter

        if (
          filters.minRating &&
          professional.rating <
            Number(filters.minRating)
        ) {
          return false;
        }

        // Verification filter

        if (
          filters.verifiedOnly &&
          !professional.isVerified
        ) {
          return false;
        }

        return true;
      }
    );

    // Sort professionals

    return results.sort((a, b) => {
      switch (sortBy) {
        case "MOST_EXPERIENCED":
          return (
            b.experienceYears - a.experienceYears
          );

        case "NAME_ASC":
          return a.fullName.localeCompare(
            b.fullName
          );

        case "NAME_DESC":
          return b.fullName.localeCompare(
            a.fullName
          );

        case "VERIFIED_FIRST":
          return (
            Number(b.isVerified) -
              Number(a.isVerified) ||
            b.rating - a.rating
          );

        case "HIGHEST_RATED":
        default: {
          const scoreA = a.reviewCount > 0 ? a.rating : -1;
          const scoreB = b.reviewCount > 0 ? b.rating : -1;
          return (
            scoreB - scoreA ||
            b.reviewCount - a.reviewCount ||
            b.experienceYears - a.experienceYears
          );
        }
      }
    });
  }, [professionals, filters, sortBy]);

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredProfessionals.length / PAGE_SIZE
    )
  );

  const currentPage = Math.min(page, totalPages);

  const visibleProfessionals =
    filteredProfessionals.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE
    );

  // Directory statistics

  const totalProfessionals = professionals.length;

  const verifiedProfessionals = professionals.filter(
    (professional) => professional.isVerified
  ).length;

  const availableProfessionals = professionals.filter(
    (professional) =>
      professional.availability ===
        "OPEN_TO_WORK" ||
      professional.availability ===
        "AVAILABLE_IMMEDIATELY"
  ).length;

  const statistics = [
    {
      icon: UsersRound,
      label: "Healthcare Professionals",
      value: totalProfessionals,
    },
    {
      icon: BadgeCheck,
      label: "Verified Professionals",
      value: verifiedProfessionals,
    },
    {
      icon: BriefcaseBusiness,
      label: "Available for Opportunities",
      value: availableProfessionals,
    },
  ];

  const activeFilters = Object.values(filters).filter(
    (value) => value !== "" && value !== false
  ).length;

  return (
    <>

      {/* Search Section */}

      <ProfessionalSearchBar
        filters={searchDraft}
        onChange={setSearchDraft}
        onSearch={handleSearch}
      />

      {/* Directory Statistics */}

      <section className="border-b border-slate-200 bg-white py-7">

        <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-3 sm:px-8">

          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-brand-primary">

                  <Icon size={24} />

                </div>

                <div>

                  <p className="text-2xl font-bold text-brand-dark">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {stat.label}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

        <p className="mx-auto mt-3 max-w-7xl px-5 text-xs text-slate-500 sm:px-8">
          Verified healthcare professionals with active public portfolios.
        </p>

      </section>

      {/* Professional Directory */}

      <section className="bg-brand-background py-10 lg:py-14">

        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">

            {/* Desktop Filters */}

            <div className="hidden lg:block">

              <ProfessionalFilters
                filters={filters}
                specialties={specialties}
                qualifications={qualifications}
                onChange={updateFilters}
                onReset={resetFilters}
              />

            </div>

            {/* Professional Results */}

            <div className="min-w-0">
              <PublicFetchBanner
                loading={loading}
                error={error}
                loadingMessage="Loading healthcare professionals..."
                onRetry={() => {
                  setError("");
                  setLoading(true);
                  setReloadKey((k) => k + 1);
                }}
              />

              {/* Results Header */}

              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <div>

                  <h2 className="text-xl font-bold text-brand-dark">

                    {filteredProfessionals.length}{" "}

                    {filteredProfessionals.length === 1
                      ? "Professional Found"
                      : "Professionals Found"}

                  </h2>

                  <p className="mt-1 text-xs text-slate-500">

                    Discover healthcare talent.

                  </p>

                </div>

                <div className="flex flex-wrap items-center gap-3">

                  {/* Mobile Filter Button */}

                  <button
                    type="button"
                    aria-expanded={showMobileFilters}
                    onClick={() =>
                      setShowMobileFilters(
                        !showMobileFilters
                      )
                    }
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-brand-dark lg:hidden"
                  >

                    <SlidersHorizontal size={16} />

                    Filters

                    {activeFilters > 0 && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">
                        {activeFilters}
                      </span>
                    )}

                  </button>

                  {/* Sorting */}

                  <select
                    aria-label="Sort professionals"
                    value={sortBy}
                    onChange={(event) => {
                      setSortBy(
                        event.target
                          .value as ProfessionalSortOption
                      );

                      setPage(1);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none"
                  >

                    {professionalSortOptions.map(
                      (option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      )
                    )}

                  </select>

                </div>

              </div>

              {/* Mobile Filters */}

              {showMobileFilters && (
                <div className="mb-6 lg:hidden">

                  <div className="mb-3 flex justify-end">

                    <button
                      type="button"
                      onClick={() =>
                        setShowMobileFilters(false)
                      }
                      className="flex items-center gap-1 text-sm text-slate-500"
                    >

                      <X size={16} />

                      Close Filters

                    </button>

                  </div>

                  <ProfessionalFilters
                    filters={filters}
                    specialties={specialties}
                    qualifications={qualifications}
                    onChange={updateFilters}
                    onReset={resetFilters}
                  />

                </div>
              )}

              <p className="mb-5 text-xs text-slate-500">
                Fictional professional profiles for
                demonstration purposes.
              </p>

              {/* Professional Cards */}

              {visibleProfessionals.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                  {visibleProfessionals.map(
                    (professional) => (
                      <ProfessionalCard
                        key={professional.id}
                        professional={professional}
                      />
                    )
                  )}

                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-20 text-center">

                  <SearchX
                    size={48}
                    className="mx-auto text-slate-300"
                  />

                  <h3 className="mt-5 text-xl font-bold text-brand-dark">

                    No Professionals Found

                  </h3>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">

                    Try changing your search keywords,
                    specialty, experience or other filters.

                  </p>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-6 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
                  >

                    Clear All Filters

                  </button>

                </div>
              )}

              {/* Pagination */}

              {totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-2">

                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setPage(currentPage - 1)
                    }
                    className="rounded-lg border border-slate-200 bg-white p-3 disabled:cursor-not-allowed disabled:opacity-40"
                  >

                    <ChevronLeft size={18} />

                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      aria-current={
                        currentPage === pageNumber
                          ? "page"
                          : undefined
                      }
                      onClick={() =>
                        setPage(pageNumber)
                      }
                      className={`h-11 min-w-11 rounded-lg border px-3 text-sm font-semibold ${
                        currentPage === pageNumber
                          ? "border-brand-primary bg-brand-primary text-white"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >

                      {pageNumber}

                    </button>
                  ))}

                  <button
                    type="button"
                    aria-label="Next page"
                    disabled={
                      currentPage === totalPages
                    }
                    onClick={() =>
                      setPage(currentPage + 1)
                    }
                    className="rounded-lg border border-slate-200 bg-white p-3 disabled:cursor-not-allowed disabled:opacity-40"
                  >

                    <ChevronRight size={18} />

                  </button>

                </div>
              )}

            </div>

          </div>

        </div>

      </section>

      {/* Professional Registration CTA */}

      <section className="bg-white py-12">

        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-7 sm:p-9 lg:flex-row lg:items-center">

            <div>

              <h2 className="text-2xl font-bold text-brand-dark">

                Are You a Healthcare Professional?

              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">

                Create your professional profile,
                showcase your qualifications and skills,
                and discover new healthcare career
                opportunities.

              </p>

            </div>

            <Link
              href="/register?role=job-seeker"
              className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
            >

              Create Your Profile

              <ArrowRight size={18} />

            </Link>

          </div>

        </div>

      </section>

    </>
  );
}
