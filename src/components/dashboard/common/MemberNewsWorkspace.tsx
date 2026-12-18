"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  Newspaper,
  Pin,
  Plus,
  Search,
  Send,
  Share2,
  AlertCircle,
} from "lucide-react";

import { memberNewsService } from "@/services/memberNewsService";
import {
  MEMBER_NEWS_CATEGORIES,
  type NewsArticle,
  type NewsSubmission,
} from "@/types/news";

type Tab = "FEED" | "BOOKMARKS" | "SUBMISSIONS";

export default function MemberNewsWorkspace() {
  const [tab, setTab] = useState<Tab>("FEED");
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [bookmarks, setBookmarks] = useState<
    Array<{ bookmarkId: string; savedAt: string; article: NewsArticle }>
  >([]);
  const [submissions, setSubmissions] = useState<NewsSubmission[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  // Submission composer / editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subCategory, setSubCategory] = useState<string>(MEMBER_NEWS_CATEGORIES[0]);
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const loadFeed = useCallback(async () => {
    const res = await memberNewsService.getPublishedFeed({
      search: search || undefined,
      category,
      page,
      limit: 9,
    });
    setArticles(res.data.items);
    setTotalPages(Math.max(1, res.data.totalPages || 1));
  }, [search, category, page]);

  const loadBookmarks = useCallback(async () => {
    const res = await memberNewsService.getBookmarks(1, 30);
    setBookmarks(res.data.items);
  }, []);

  const loadSubmissions = useCallback(async () => {
    const res = await memberNewsService.getMySubmissions();
    setSubmissions(res.data);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await Promise.all([loadFeed(), loadBookmarks(), loadSubmissions()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load news workspace.");
    } finally {
      setLoading(false);
    }
  }, [loadFeed, loadBookmarks, loadSubmissions]);

  useEffect(() => {
    const id = window.setTimeout(() => void refreshAll(), 0);
    return () => window.clearTimeout(id);
  }, [refreshAll]);

  async function handleToggleBookmark(article: NewsArticle) {
    setError("");
    try {
      if (article.isBookmarked) {
        await memberNewsService.removeBookmark(article.id);
        setFeedback("Removed from saved articles.");
      } else {
        await memberNewsService.bookmarkArticle(article.id);
        setFeedback("Saved to your bookmarks.");
      }
      await Promise.all([loadFeed(), loadBookmarks()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update bookmark.");
    }
  }

  async function handleShare(article: NewsArticle) {
    const url = `${window.location.origin}/news/${article.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Article link copied to clipboard.");
    } catch {
      setFeedback(`Share link: ${url}`);
    }
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSubCategory(MEMBER_NEWS_CATEGORIES[0]);
    setSummary("");
    setContent("");
    setCoverImageFile(null);
  }

  function startEdit(item: NewsSubmission) {
    setEditingId(item.id);
    setTitle(item.title);
    setSubCategory(item.category);
    setSummary(item.excerpt);
    setContent(item.content);
    setCoverImageFile(null);
    setTab("SUBMISSIONS");
  }

  async function saveArticle(e: FormEvent, submitNow: boolean) {
    e.preventDefault();
    setError("");
    setFeedback("");
    setSaving(true);
    try {
      if (editingId) {
        await memberNewsService.updateSubmission(editingId, {
          title: title.trim(),
          category: subCategory,
          summary: summary.trim(),
          content: content.trim(),
          submitNow,
          coverImageFile,
        });
      } else {
        await memberNewsService.createSubmission({
          title: title.trim(),
          category: subCategory,
          summary: summary.trim(),
          content: content.trim(),
          submitNow,
          coverImageFile,
        });
      }
      resetForm();
      await loadSubmissions();
      setFeedback(
        submitNow
          ? "Article submitted for Admin editorial approval."
          : "Article saved as draft."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save article.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitExisting(id: string) {
    setError("");
    try {
      await memberNewsService.submitForApproval(id);
      await loadSubmissions();
      setFeedback("Article submitted for Admin approval.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit article.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Healthcare News
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Read verified healthcare updates, bookmark articles, or submit articles for editorial review.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTab("SUBMISSIONS")}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Plus size={16} />
          Submit Article
        </button>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
          <CheckCircle2 size={16} />
          {feedback}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2">
        {[
          { id: "FEED" as const, label: "All Published News", icon: Newspaper },
          { id: "BOOKMARKS" as const, label: `Saved Articles (${bookmarks.length})`, icon: Bookmark },
          { id: "SUBMISSIONS" as const, label: `My Submissions (${submissions.length})`, icon: FileText },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                tab === item.id
                  ? "bg-emerald-50 text-brand-primary"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={15} />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
          <Loader2 size={18} className="mr-2 animate-spin text-brand-secondary" />
          Loading healthcare news...
        </div>
      ) : tab === "FEED" ? (
        <div className="space-y-5">
          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search title, author, or summary..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-emerald-500"
              />
            </div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none"
            >
              <option value="ALL">All Categories</option>
              {MEMBER_NEWS_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {articles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              No published articles match your filter.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                        {article.category}
                      </span>
                      {article.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                          <Pin size={11} />
                          Pinned
                        </span>
                      )}
                      {article.isFeatured && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                          Featured
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-brand-dark line-clamp-2">
                      <Link href={`/news/${article.slug}`} className="hover:text-brand-primary">
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-xs leading-6 text-slate-600 line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        {article.author}
                        {article.authorDesignation ? ` · ${article.authorDesignation}` : ""}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye size={12} />
                        {article.viewCount ?? 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/news/${article.slug}`}
                        className="flex-1 rounded-xl bg-brand-primary px-3 py-2 text-center text-xs font-semibold text-white hover:bg-brand-secondary"
                      >
                        Read Article
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleToggleBookmark(article)}
                        title={article.isBookmarked ? "Remove bookmark" : "Bookmark"}
                        className={`rounded-xl border p-2 ${
                          article.isBookmarked
                            ? "border-emerald-300 bg-emerald-50 text-brand-primary"
                            : "border-slate-200 text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        <Bookmark size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleShare(article)}
                        title="Copy share link"
                        className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
                      >
                        <Share2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs">
              <span className="text-slate-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : tab === "BOOKMARKS" ? (
        <div className="space-y-4">
          {bookmarks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              No saved articles yet. Bookmark articles from the feed to read them anytime.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {bookmarks.map(({ bookmarkId, savedAt, article }) => (
                <div
                  key={bookmarkId}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {article.category}
                    </span>
                    <h3 className="mt-2 font-semibold text-brand-dark">
                      <Link href={`/news/${article.slug}`} className="hover:text-brand-primary">
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                      {article.excerpt}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      Saved on {new Date(savedAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleToggleBookmark({ ...article, isBookmarked: true })
                    }
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void saveArticle(e, true)}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-brand-dark">
                {editingId ? "Edit News Submission" : "Submit Healthcare News Article"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-slate-500 hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-slate-600">
                  Article Title *
                </label>
                <input
                  required
                  minLength={5}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Category *
                </label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
                >
                  {MEMBER_NEWS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">
                Summary *
              </label>
              <textarea
                required
                minLength={10}
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">
                Article Content *
              </label>
              <textarea
                required
                minLength={25}
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
                <ImageIcon size={15} className="text-brand-secondary" />
                <span>
                  {coverImageFile
                    ? coverImageFile.name
                    : "Upload Cover Image (JPG/PNG/WebP)"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setCoverImageFile(e.target.files?.[0] ?? null)}
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={(e) => void saveArticle(e as unknown as FormEvent, false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
                >
                  <Send size={14} />
                  Submit for Approval
                </button>
              </div>
            </div>
          </form>

          {/* My Submissions List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="font-semibold text-brand-dark">My Article Submissions</h3>
            {submissions.length === 0 ? (
              <p className="text-xs text-slate-500">
                You have not drafted or submitted any healthcare news articles yet.
              </p>
            ) : (
              <div className="space-y-3">
                {submissions.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 p-4 text-xs"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <p className="font-semibold text-brand-dark">{item.title}</p>
                      <p className="text-slate-500">
                        {item.category} · Status: <strong>{item.status}</strong>
                        {item.status === "PUBLISHED" ? ` · ${item.viewCount} views` : ""}
                      </p>
                      {item.rejectionReason && (
                        <p className="rounded-lg bg-red-50 px-2.5 py-1.5 text-red-700">
                          Admin Note: {item.rejectionReason}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {(item.status === "DRAFT" || item.status === "REJECTED") && (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600"
                          >
                            <Edit3 size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleSubmitExisting(item.id)}
                            className="rounded-lg bg-brand-primary px-3 py-1.5 font-semibold text-white"
                          >
                            Submit
                          </button>
                        </>
                      )}
                      {item.status === "PUBLISHED" && (
                        <Link
                          href={`/news/${item.slug}`}
                          className="rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-800"
                        >
                          View Published
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

