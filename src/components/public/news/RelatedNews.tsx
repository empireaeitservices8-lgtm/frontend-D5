import Link from "next/link";
import { ArrowRight } from "lucide-react";

import NewsCard from "@/components/public/news/NewsCard";

import { featuredNews } from "@/constants/featuredNews";
import type { NewsArticle } from "@/types/news";

interface RelatedNewsProps {
  currentArticle: NewsArticle;
}

export default function RelatedNews({
  currentArticle,
}: RelatedNewsProps) {
  const relatedArticles = featuredNews
    .filter(
      (article) => article.id !== currentArticle.id
    )
    .sort((a, b) => {
      const categoryScore =
        Number(b.category === currentArticle.category) -
        Number(a.category === currentArticle.category);

      return (
        categoryScore ||
        Date.parse(b.publishedAt) -
          Date.parse(a.publishedAt)
      );
    })
    .slice(0, 3);

  if (relatedArticles.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-slate-200 bg-white py-14 lg:py-20">

      <div className="mx-auto max-w-7xl px-5 sm:px-8">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-2xl font-semibold text-brand-dark sm:text-3xl">
              Continue Reading
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Discover more healthcare insights
              and career guidance.
            </p>
          </div>

          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
          >
            View All Articles
            <ArrowRight size={18} />
          </Link>

        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {relatedArticles.map((article) => (
            <NewsCard
              key={article.id}
              article={article}
            />
          ))}

        </div>

      </div>

    </section>
  );
}