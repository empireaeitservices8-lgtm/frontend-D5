
import SafeImage from "@/components/common/SafeImage";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CalendarDays,
  Clock3,
  UserRound,
  CheckCircle2,
  Newspaper,
  List,
  Eye,
  Pin,
} from "lucide-react";

import ShareArticle from "@/components/public/news/ShareArticle";
import BookmarkArticleButton from "@/components/public/news/BookmarkArticleButton";

import type {
  DetailedNewsArticle,
} from "@/constants/newsDetails";

interface NewsDetailsProps {
  article: DetailedNewsArticle;
}

const categoryLabels = {
  INDUSTRY_UPDATES: "Industry Updates",
  MEDICAL_INNOVATION: "Medical Innovation",
  CAREER_GUIDANCE: "Career Guidance",
  RECRUITMENT_TRENDS: "Recruitment Trends",
  HEALTHCARE_EDUCATION: "Healthcare Education",
};

const fallbackImages: Record<string, string> = {
  "Healthcare Policy":
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=85",
  "Medical Research":
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1600&q=85",
  "Hospital News":
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85",
  "Career Tips":
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=85",
  "General Healthcare News":
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1600&q=85",
  INDUSTRY_UPDATES:
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=85",

  MEDICAL_INNOVATION:
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1600&q=85",

  CAREER_GUIDANCE:
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=85",

  RECRUITMENT_TRENDS:
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85",

  HEALTHCARE_EDUCATION:
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1600&q=85",
};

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

function getCategoryLabel(category: string) {
  return (
    categoryLabels[category as keyof typeof categoryLabels] ||
    (category ? category.replaceAll("_", " ") : "Healthcare News")
  );
}

export default function NewsDetails({
  article,
}: NewsDetailsProps) {
  return (
    <div className="bg-[#f7f9f6]">

      {/* Breadcrumb */}

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-5 py-5 text-sm text-slate-500 sm:px-8">

          <Link
            href="/"
            className="hover:text-brand-primary"
          >
            Home
          </Link>

          <ChevronRight size={14} />

          <Link
            href="/news"
            className="hover:text-brand-primary"
          >
            Healthcare News
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-brand-dark">
            {getCategoryLabel(article.category)}
          </span>

        </div>
      </div>

      <article className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">

        {/* Article Header */}

        <header className="mx-auto max-w-4xl">

          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
          >
            <ArrowLeft size={17} />
            Back to News
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold text-brand-primary">
              {getCategoryLabel(article.category)}
            </span>
            {article.isPinned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
                <Pin size={13} />
                Pinned
              </span>
            )}
          </div>

          <h1 className="mt-6 text-4xl font-semibold leading-[1.15] tracking-tight text-brand-dark sm:text-5xl lg:text-6xl">
            {article.title}
          </h1>

          <p className="mt-6 text-lg leading-9 text-slate-600">
            {article.excerpt}
          </p>

          {/* Author and Metadata */}

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-y border-slate-200 py-6">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-brand-primary">
                <UserRound size={22} />
              </div>

              <div>
                <p className="text-sm font-semibold text-brand-dark">
                  {article.author}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {article.authorDesignation || "Editorial Contributor"}
                </p>
              </div>

            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarDays size={17} />
              {formatDate(article.publishedAt)}
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock3 size={17} />
              {article.readingTime} min read
            </div>

            {typeof article.viewCount === "number" && (
              <div className="flex items-center gap-1.5 text-sm text-slate-500">
                <Eye size={16} />
                {article.viewCount} views
              </div>
            )}

            <div className="ml-auto">
              <BookmarkArticleButton
                articleId={article.id}
                initialBookmarked={Boolean(article.isBookmarked)}
              />
            </div>

          </div>

        </header>

        {/* Cover Image */}

        <div className="relative mt-9 h-[280px] overflow-hidden rounded-3xl bg-emerald-100 sm:h-[420px] lg:h-[520px]">

          <SafeImage
            src={
              article.coverImage ||
              fallbackImages[article.category] ||
              fallbackImages.INDUSTRY_UPDATES
            }
            fallbackSrc={fallbackImages.INDUSTRY_UPDATES}
            alt={`Cover image for ${article.title}`}
            fill
            preload
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />

        </div>

        {/* Article Body */}

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">

          {/* Main Content */}

          <div className="min-w-0">

            <p className="text-lg leading-9 text-slate-700">
              {article.introduction}
            </p>

            {article.sections.map((section, index) => (
              <section
                key={section.heading}
                id={`section-${index + 1}`}
                className="mt-10 scroll-mt-28"
              >

                <h2 className="text-2xl font-semibold tracking-tight text-brand-dark sm:text-3xl">
                  {section.heading}
                </h2>

                <div className="mt-5 space-y-5">

                  {section.paragraphs.map(
                    (paragraph, paragraphIndex) => (
                      <p
                        key={paragraphIndex}
                        className="text-base leading-9 text-slate-600"
                      >
                        {paragraph}
                      </p>
                    )
                  )}

                </div>

              </section>
            ))}

            {/* Key Takeaways */}

            <section
              id="key-takeaways"
              className="mt-10 scroll-mt-28 rounded-2xl border border-emerald-200 bg-emerald-50 p-7 sm:p-8"
            >

              <h2 className="text-xl font-bold text-brand-primary">
                Key Takeaways
              </h2>

              <ul className="mt-5 space-y-4">

                {article.keyTakeaways.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-7 text-emerald-900"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-1 shrink-0 text-brand-secondary"
                    />

                    {item}
                  </li>
                ))}

              </ul>

            </section>

            {/* Conclusion */}

            <section
              id="conclusion"
              className="mt-10 scroll-mt-28"
            >

              <h2 className="text-2xl font-semibold text-brand-dark">
                Conclusion
              </h2>

              <p className="mt-5 text-base leading-9 text-slate-600">
                {article.conclusion}
              </p>

            </section>

            {/* Tags */}

            <div className="mt-10 flex flex-wrap gap-2 border-t border-slate-200 pt-7">

              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-medium text-brand-primary"
                >
                  {tag}
                </span>
              ))}

            </div>

            {/* Share Article */}

            <div className="mt-8 border-t border-slate-200 pt-7">

              <h3 className="mb-4 font-semibold text-brand-dark">
                Share this article
              </h3>

              <ShareArticle title={article.title} />

            </div>

            {/* Editorial Notice */}

            <div className="mt-10 rounded-xl border border-slate-200 bg-white p-5">

              <p className="text-xs leading-6 text-slate-500">
                This article is sample editorial content
                created for the D5 Connect demonstration.
                It is not a verified news report or a
                substitute for professional clinical guidance.
              </p>

            </div>

          </div>

          {/* Sidebar */}

          <aside className="space-y-6 lg:sticky lg:top-28">

            {/* Table of Contents */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <div className="flex items-center gap-2">
                <List
                  size={20}
                  className="text-brand-secondary"
                />

                <h3 className="font-bold text-brand-dark">
                  In This Article
                </h3>
              </div>

              <nav
                aria-label="Article contents"
                className="mt-5 space-y-4"
              >

                {article.sections.map((section, index) => (
                  <a
                    key={section.heading}
                    href={`#section-${index + 1}`}
                    className="block text-sm leading-6 text-slate-600 hover:text-brand-secondary"
                  >
                    {section.heading}
                  </a>
                ))}

                <a
                  href="#key-takeaways"
                  className="block text-sm text-slate-600 hover:text-brand-secondary"
                >
                  Key Takeaways
                </a>

                <a
                  href="#conclusion"
                  className="block text-sm text-slate-600 hover:text-brand-secondary"
                >
                  Conclusion
                </a>

              </nav>

            </div>

            {/* Career CTA */}

            <div className="rounded-2xl bg-brand-primary p-6 text-white">

              <Newspaper
                size={28}
                className="text-emerald-200"
              />

              <h3 className="mt-5 text-xl font-semibold">
                Your next opportunity awaits.
              </h3>

              <p className="mt-3 text-sm leading-7 text-emerald-100">
                Discover healthcare careers and
                connect with healthcare employers.
              </p>

              <Link
                href="/jobs"
                className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
              >
                Explore Jobs
                <ArrowRight size={17} />
              </Link>

            </div>

            {/* Learning CTA */}

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">

              <h3 className="font-semibold text-brand-primary">
                Continue Learning
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Explore healthcare courses,
                workshops and professional events.
              </p>

              <Link
                href="/events"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
              >
                Browse Events
                <ArrowRight size={16} />
              </Link>

            </div>

          </aside>

        </div>

      </article>

    </div>
  );
}
