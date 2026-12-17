import Link from "next/link";

import {
  ArrowRight,
  Newspaper,
} from "lucide-react";

import NewsCard from "@/components/public/news/NewsCard";
import type { NewsArticle } from "@/types/news";

export default function LatestNews({
  articles = [],
  loading = false,
}: {
  articles?: NewsArticle[];
  loading?: boolean;
}) {
  const visibleArticles = [...articles]
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() -
        new Date(a.publishedAt).getTime()
    )
    .slice(0, 3);

  return (
    <section className="bg-white py-16 lg:py-24">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        {/* Section Header */}

        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-brand-secondary">

              <Newspaper size={16} />

              STAY INFORMED. STAY AHEAD.

            </div>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">

              Latest Healthcare{" "}

              <span className="text-brand-secondary">

                News & Insights

              </span>

            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">

              Stay updated with healthcare industry
              developments, medical innovations,
              professional career guidance and
              emerging recruitment trends.

            </p>

          </div>

          {/* View All News */}

          <Link
            href="/news"
            className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-emerald-50"
          >

            View All News

            <ArrowRight size={17} />

          </Link>

        </div>

        {/* News Cards */}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : visibleArticles.length > 0 ? (

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {visibleArticles.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
              />
            ))}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">

            <Newspaper
              size={40}
              className="mx-auto text-slate-400"
            />

            <h3 className="mt-4 text-lg font-bold text-brand-dark">

              No Articles Available

            </h3>

            <p className="mt-2 text-sm text-slate-500">

              Check back later for healthcare news
              and insights.

            </p>

          </div>

        )}

        {/* Bottom CTA */}

        <div className="mt-12 text-center">

          <p className="text-sm text-slate-500">

            Expand your knowledge and stay connected
            with the healthcare industry.

          </p>

          <Link
            href="/news"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
          >

            Explore All News & Insights

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

    </section>
  );
}