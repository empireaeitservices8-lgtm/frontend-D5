"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import NewsDetails from "@/components/public/news/NewsDetails";
import { publicService } from "@/services/publicService";
import type { DetailedNewsArticle } from "@/constants/newsDetails";
import type { NewsCategory } from "@/types/news";

export default function NewsDetailsPage() {
  const params = useParams<{ slug: string }>();
  const [article, setArticle] = useState<DetailedNewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicService
      .getNewsBySlug(params.slug)
      .then((raw) => {
        const body = String(raw.content || "");
        const paragraphs = body
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);
        setArticle({
          id: String(raw.id),
          slug: String(raw.slug),
          title: String(raw.title),
          excerpt: String(raw.excerpt || ""),
          category:
            (raw.category as NewsCategory) || "INDUSTRY_UPDATES",
          coverImage: raw.coverImage ? String(raw.coverImage) : undefined,
          author: String(raw.author || "D5 Connect Editorial"),
          authorDesignation: raw.authorDesignation
            ? String(raw.authorDesignation)
            : undefined,
          publishedAt: String(raw.publishedAt || new Date().toISOString()),
          readingTime: Number(raw.readingTime || 4),
          isFeatured: Boolean(raw.isFeatured),
          isPinned: Boolean(raw.isPinned),
          viewCount: typeof raw.viewCount === "number" ? raw.viewCount : 0,
          isBookmarked: Boolean(raw.isBookmarked),
          introduction: String(raw.excerpt || ""),
          sections: [
            {
              heading: String(raw.title),
              paragraphs: paragraphs.length > 0 ? paragraphs : [body],
            },
          ],
          keyTakeaways: [],
          conclusion: "",
          tags: [String(raw.category || "Healthcare")],
        });
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Article not found.")
      )
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading article...
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-brand-dark">
          Article Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <Link
          href="/news"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          All News
        </Link>
      </div>
    );
  }

  return <NewsDetails article={article} />;
}
