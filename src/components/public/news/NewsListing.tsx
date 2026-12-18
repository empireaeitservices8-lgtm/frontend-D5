
"use client";

import { useEffect, useMemo, useState } from "react";
import SafeImage from "@/components/common/SafeImage";
import Link from "next/link";

import {
  ArrowUpRight,
  ArrowRight,
  Search,
  SearchX,
  Newspaper,
  CalendarDays,
  Clock3,
  ChevronDown,
} from "lucide-react";

import NewsCard from "@/components/public/news/NewsCard";
import { publicService } from "@/services/publicService";
import PublicFetchBanner from "@/components/common/PublicFetchBanner";
import type { NewsArticle } from "@/types/news";

const categories = [
  { label: "All News", value: "ALL" },
  { label: "Healthcare Policy", value: "Healthcare Policy" },
  { label: "Medical Research", value: "Medical Research" },
  { label: "Hospital News", value: "Hospital News" },
  { label: "Career Tips", value: "Career Tips" },
  { label: "General Healthcare News", value: "General Healthcare News" },
  { label: "Industry Updates", value: "INDUSTRY_UPDATES" },
  { label: "Medical Innovation", value: "MEDICAL_INNOVATION" },
  { label: "Career Guidance", value: "CAREER_GUIDANCE" },
];

const fallbackImage =
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=85";

const PAGE_SIZE = 9;

function formatDate(date: string) {
  const parsed = date ? new Date(date) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) {
    return "Recently published";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export default function NewsListing() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [sort, setSort] = useState("LATEST");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    publicService
      .listNews({ limit: 50 })
      .then((res) => {
        if (!active) return;
        setArticles(res.items as unknown as NewsArticle[]);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load news articles right now."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const featuredArticle = useMemo(() => {
    return [...articles]
      .filter((article) => article.isFeatured)
      .sort(
        (a, b) =>
          Date.parse(b.publishedAt) -
          Date.parse(a.publishedAt)
      )[0];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return articles
      .filter((article) => {
        const searchableText = [
          article.title,
          article.excerpt,
          article.author,
          article.category.replaceAll("_", " "),
        ]
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          !keyword || searchableText.includes(keyword);

        const matchesCategory =
          category === "ALL" ||
          article.category === category;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        if (sort === "OLDEST") {
          return (
            Date.parse(a.publishedAt) -
            Date.parse(b.publishedAt)
          );
        }

        if (sort === "NAME_ASC") {
          return a.title.localeCompare(b.title);
        }

        return (
          Date.parse(b.publishedAt) -
          Date.parse(a.publishedAt)
        );
      });
  }, [articles, search, category, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / PAGE_SIZE)
  );

  const visibleArticles = filteredArticles.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  function resetFilters() {
    setSearch("");
    setCategory("ALL");
    setSort("LATEST");
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-[#f7f9f6]">

      {/* Page Header */}

      <section className="border-b border-emerald-900/10">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">

          <div className="flex items-center gap-2 text-brand-secondary">
            <Newspaper size={18} />

            <span className="text-xs font-semibold tracking-[0.18em]">
              THE D5 CONNECT JOURNAL
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-brand-dark sm:text-6xl">
            Healthcare insights.
            <span className="block text-brand-secondary">
              Stay ahead.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
            Explore healthcare industry updates,
            medical innovations, recruitment trends
            and expert career guidance.
          </p>

          <div className="mt-8 flex max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <Search
              size={21}
              className="shrink-0 text-brand-secondary"
            />

            <input
              type="search"
              aria-label="Search healthcare news"
              placeholder="Search articles and healthcare topics..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent text-sm text-slate-700 outline-none"
            />
          </div>

        </div>
      </section>

      {/* Featured Article */}

      {featuredArticle &&
        !search.trim() &&
        category === "ALL" && (
          <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">

            <div className="grid overflow-hidden rounded-3xl bg-brand-primary lg:grid-cols-2">

              <div className="relative min-h-[280px] lg:min-h-[390px]">
                <SafeImage
                  src={
                    featuredArticle.coverImage ||
                    fallbackImage
                  }
                  fallbackSrc={fallbackImage}
                  alt={featuredArticle.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-col justify-center p-8 sm:p-10 lg:p-12">

                <span className="w-fit rounded-full bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-emerald-100">
                  FEATURED ARTICLE
                </span>

                <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                  {featuredArticle.title}
                </h2>

                <p className="mt-5 text-sm leading-8 text-emerald-100">
                  {featuredArticle.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-emerald-100">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {formatDate(featuredArticle.publishedAt)}
                  </span>

                  <span className="flex items-center gap-2">
                    <Clock3 size={16} />
                    {featuredArticle.readingTime} min read
                  </span>
                </div>

                <Link
                  href={`/news/${featuredArticle.slug}`}
                  className="group mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-emerald-100"
                >
                  Read Article
                  <ArrowUpRight size={18} />
                </Link>

              </div>
            </div>

          </section>
        )}

      {/* News Listing */}

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <PublicFetchBanner
          loading={loading}
          error={error}
          loadingMessage="Loading healthcare news..."
          onRetry={() => {
            setError("");
            setLoading(true);
            setReloadKey((k) => k + 1);
          }}
        />

        {/* Categories */}

        <div className="flex gap-3 overflow-x-auto border-b border-slate-200 pb-5">

          {categories.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={category === item.value}
              onClick={() => {
                setCategory(item.value);
                setPage(1);
              }}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
                category === item.value
                  ? "bg-brand-primary text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              {item.label}
            </button>
          ))}

        </div>

        {/* Results Header */}

        <div className="my-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-2xl font-bold text-brand-dark">
              Latest Articles
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {filteredArticles.length} articles found
            </p>
          </div>

          <div className="relative">
            <select
              aria-label="Sort articles"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className="appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-10 text-sm text-slate-600"
            >
              <option value="LATEST">Latest First</option>
              <option value="OLDEST">Oldest First</option>
              <option value="NAME_ASC">Name: A to Z</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
            />
          </div>

        </div>

        {/* Article Cards */}

        {visibleArticles.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {visibleArticles.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
              />
            ))}

          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white px-5 py-20 text-center">

            <SearchX
              size={48}
              strokeWidth={1.5}
              className="mx-auto text-brand-secondary"
            />

            <h3 className="mt-5 text-xl font-bold text-brand-dark">
              No Articles Found
            </h3>

            <p className="mt-3 text-sm text-slate-500">
              Try another keyword or news category.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
            >
              Reset Filters
            </button>

          </div>
        )}

        {/* Pagination */}

        {totalPages > 1 && (
          <div className="mt-10 flex flex-wrap justify-center gap-2">

            {Array.from({ length: totalPages }).map(
              (_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-current={
                    page === index + 1
                      ? "page"
                      : undefined
                  }
                  onClick={() => setPage(index + 1)}
                  className={`h-10 w-10 rounded-lg text-sm font-semibold ${
                    page === index + 1
                      ? "bg-brand-primary text-white"
                      : "border border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {index + 1}
                </button>
              )
            )}

          </div>
        )}

        <p className="mt-7 text-xs text-slate-500">
          Articles shown are demonstration editorial content.
        </p>

      </section>

      {/* Career CTA */}

      <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8">

        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-emerald-100/70 p-8 lg:flex-row lg:items-center lg:p-12">

          <div>
            <h2 className="text-2xl font-semibold text-brand-primary">
              Ready for your next career move?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
              Discover healthcare opportunities and
              connect with employers on D5 Connect.
            </p>
          </div>

          <Link
            href="/jobs"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-brand-primary px-6 py-4 text-sm font-semibold text-white hover:bg-brand-secondary"
          >
            Explore Healthcare Jobs
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

    </div>
  );
}
