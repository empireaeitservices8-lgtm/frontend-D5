"use client";

import { useEffect, useMemo, useState } from "react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import Link from "next/link";

import {
  Building2,
  BadgeCheck,
  BriefcaseBusiness,
  SlidersHorizontal,
  SearchX,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
} from "lucide-react";

import EmployerCard from "@/components/public/employers/EmployerCard";
import EmployerSearchBar from "@/components/public/employers/EmployerSearchBar";
import EmployerFilters from "@/components/public/employers/EmployerFilters";

import { publicService } from "@/services/publicService";
import PublicFetchBanner from "@/components/common/PublicFetchBanner";
import type { Employer } from "@/types/employer";

import {
  employerSortOptions,
} from "@/constants/employerFilters";

import {
  defaultEmployerFilters,
  type EmployerFilterValues,
  type EmployerSortOption,
} from "@/types/employerFilters";

const PAGE_SIZE = 6;

export default function EmployerListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [employers, setEmployers] = useState<Employer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    publicService
      .listEmployers({ limit: 50 })
      .then((res) => {
        if (!active) return;
        setEmployers(res.items as unknown as Employer[]);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load employers right now."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const organizationTypes = useMemo(
    () =>
      Array.from(
        new Set(
          employers
            .map((employer) => employer.organizationType)
            .filter(Boolean)
        )
      ).sort(),
    [employers]
  );

  const searchKey = searchParams.toString();

  const filters: EmployerFilterValues = useMemo(
    () => ({
      search: searchParams.get("search") ?? "",
      location: searchParams.get("location") ?? "",
      organizationType: searchParams.get("organizationType") ?? "",
      verifiedOnly: searchParams.get("verifiedOnly") === "true",
      hiringOnly: searchParams.get("hiringOnly") === "true",
    }),
    [searchParams]
  );

  const [draftOverride, setDraftOverride] = useState<{
    key: string;
    values: EmployerFilterValues;
  } | null>(null);

  const searchDraft: EmployerFilterValues =
    draftOverride && draftOverride.key === searchKey
      ? draftOverride.values
      : filters;

  const setSearchDraft = (next: EmployerFilterValues) => {
    setDraftOverride({ key: searchKey, values: next });
  };

  const [sortBy, setSortBy] =
    useState<EmployerSortOption>("NAME_ASC");

  const [pageState, setPageState] = useState<{ key: string; value: number }>({
    key: searchKey,
    value: 1,
  });
  const page = pageState.key === searchKey ? pageState.value : 1;
  const setPage = (nextPage: number) => {
    setPageState({ key: searchKey, value: nextPage });
  };

  const [showMobileFilters, setShowMobileFilters] =
    useState(false);

  // Update filters and URL

  function updateFilters(next: EmployerFilterValues) {
    setDraftOverride(null);
    setPage(1);

    const params = new URLSearchParams();

    Object.entries(next).forEach(([key, value]) => {
      if (value !== "" && value !== false) {
        params.set(key, String(value));
      }
    });

    const query = params.toString();
    const targetUrl = query ? `/employers?${query}` : "/employers";
    const currentUrl = searchKey ? `/employers?${searchKey}` : "/employers";

    if (targetUrl !== currentUrl) {
      router.push(targetUrl, { scroll: false });
    }
  }

  // Search

  function handleSearch() {
    updateFilters({
      ...filters,
      search: searchDraft.search,
      location: searchDraft.location,
    });
  }

  // Reset filters

  function resetFilters() {
    setSearchDraft(defaultEmployerFilters);
    updateFilters(defaultEmployerFilters);
    setSortBy("NAME_ASC");
  }

  // Filter and sort employers

  const filteredEmployers = useMemo(() => {
    const keyword = filters.search
      .trim()
      .toLowerCase();

    const location = filters.location
      .trim()
      .toLowerCase();

    const results = employers.filter(
      (employer) => {
        const searchableText = [
          employer.name,
          employer.organizationType,
          employer.location,
        ]
          .join(" ")
          .toLowerCase();

        if (
          keyword &&
          !searchableText.includes(keyword)
        ) {
          return false;
        }

        if (
          location &&
          !employer.location
            .toLowerCase()
            .includes(location)
        ) {
          return false;
        }

        if (
          filters.organizationType &&
          employer.organizationType !==
            filters.organizationType
        ) {
          return false;
        }

        if (
          filters.verifiedOnly &&
          !employer.isVerified
        ) {
          return false;
        }

        if (
          filters.hiringOnly &&
          employer.openJobs <= 0
        ) {
          return false;
        }

        return true;
      }
    );

    return results.sort((a, b) => {
      switch (sortBy) {
        case "NAME_DESC":
          return b.name.localeCompare(a.name);

        case "MOST_JOBS":
          return b.openJobs - a.openJobs;

        case "VERIFIED_FIRST":
          return (
            Number(b.isVerified) -
              Number(a.isVerified) ||
            a.name.localeCompare(b.name)
          );

        case "NAME_ASC":
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [employers, filters, sortBy]);

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredEmployers.length / PAGE_SIZE
    )
  );

  const currentPage = Math.min(page, totalPages);

  const visibleEmployers = filteredEmployers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Directory statistics

  const totalEmployers = employers.length;

  const verifiedEmployers = employers.filter(
    (employer) => employer.isVerified
  ).length;

  const totalOpenJobs = employers.reduce(
    (total, employer) => total + employer.openJobs,
    0
  );

  const statistics = [
    {
      icon: Building2,
      label: "Healthcare Employers",
      value: totalEmployers,
    },
    {
      icon: BadgeCheck,
      label: "Verified Organisations",
      value: verifiedEmployers,
    },
    {
      icon: BriefcaseBusiness,
      label: "Open Job Opportunities",
      value: totalOpenJobs,
    },
  ];

  const activeFilters = Object.values(filters).filter(
    (value) => value !== "" && value !== false
  ).length;

  return (
    <>

      {/* Search Section */}

      <EmployerSearchBar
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
          Statistics are based on demonstration data.
        </p>

      </section>

      {/* Employer Directory */}

      <section className="bg-brand-background py-10 lg:py-14">

        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          <div className="grid items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">

            {/* Desktop Filters */}

            <div className="hidden lg:block">

              <EmployerFilters
                filters={filters}
                organizationTypes={organizationTypes}
                onChange={updateFilters}
                onReset={resetFilters}
              />

            </div>

            {/* Employer Results */}

            <div>
              <PublicFetchBanner
                loading={loading}
                error={error}
                loadingMessage="Loading healthcare employers..."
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

                    {filteredEmployers.length}{" "}

                    {filteredEmployers.length === 1
                      ? "Employer Found"
                      : "Employers Found"}

                  </h2>

                  <p className="mt-1 text-xs text-slate-500">

                    Discover healthcare organisations.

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

                  {/* Sort Dropdown */}

                  <select
                    aria-label="Sort employers"
                    value={sortBy}
                    onChange={(event) => {
                      setSortBy(
                        event.target
                          .value as EmployerSortOption
                      );

                      setPage(1);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none"
                  >

                    {employerSortOptions.map(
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

                  <EmployerFilters
                    filters={filters}
                    organizationTypes={organizationTypes}
                    onChange={updateFilters}
                    onReset={resetFilters}
                  />

                </div>
              )}

              <p className="mb-5 text-xs text-slate-500">
                Sample employer profiles for demonstration.
              </p>

              {/* Employer Cards */}

              {visibleEmployers.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  {visibleEmployers.map((employer) => (
                    <EmployerCard
                      key={employer.id}
                      employer={employer}
                    />
                  ))}

                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-20 text-center">

                  <SearchX
                    size={48}
                    className="mx-auto text-slate-300"
                  />

                  <h3 className="mt-5 text-xl font-bold text-brand-dark">

                    No Employers Found

                  </h3>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">

                    Try changing your search keywords,
                    location or selected filters.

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

      {/* Employer Registration CTA */}

      <section className="bg-white py-12">

        <div className="mx-auto max-w-7xl px-5 sm:px-8">

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-7 sm:p-9 lg:flex-row lg:items-center">

            <div>

              <h2 className="text-2xl font-bold text-brand-dark">

                Represent a Healthcare Organisation?

              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">

                Create your employer profile, showcase
                your organisation and connect with
                qualified healthcare professionals.

              </p>

            </div>

            <Link
              href="/register?role=employer"
              className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
            >

              Register as Employer

              <ArrowRight size={18} />

            </Link>

          </div>

        </div>

      </section>

    </>
  );
}