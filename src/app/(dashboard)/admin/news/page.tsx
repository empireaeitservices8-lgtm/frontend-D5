"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Newspaper,
  Plus,
  CheckCircle2,
  AlertCircle,
  Eye,
  Pin,
  Star,
  Archive,
  X,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import { MEMBER_NEWS_CATEGORIES } from "@/types/news";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<Array<Record<string, unknown>>>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [previewArt, setPreviewArt] = useState<Record<string, unknown> | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Record<string, unknown> | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [approveTarget, setApproveTarget] = useState<Record<string, unknown> | null>(null);
  const [scheduleAt, setScheduleAt] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(MEMBER_NEWS_CATEGORIES[0]);
  const [author, setAuthor] = useState("D5 Connect Editorial");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [status, setStatus] = useState("PUBLISHED");
  const [isFeatured, setIsFeatured] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadNews() {
    try {
      const data = await adminService.listNews();
      setArticles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load articles.");
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadNews(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await adminService.createNews({
        title: title.trim(),
        category: category.trim(),
        author: author.trim(),
        excerpt: excerpt.trim(),
        content: content.trim(),
        status,
        isFeatured,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
      });
      setTitle("");
      setExcerpt("");
      setContent("");
      setSeoTitle("");
      setSeoDescription("");
      await loadNews();
      setMessage("Article saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create article."
      );
    }
  }

  async function handleTogglePublish(id: string, nextStatus: string) {
    try {
      await adminService.updateNews(id, { status: nextStatus });
      await loadNews();
      setMessage(`Article status updated to ${nextStatus}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update article."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          News & Articles
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Publish healthcare updates, clinical insights, and platform news.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
          <Plus size={18} className="text-brand-secondary" />
          Write News Article
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              Headline *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Category *
            </label>
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Author
            </label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              SEO Title
            </label>
            <input
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Publication Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputClass}
            >
              <option value="PUBLISHED">Publish Now</option>
              <option value="DRAFT">Save Draft</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-medium text-slate-600">
              Summary Excerpt * (min 10 chars)
            </label>
            <textarea
              required
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-medium text-slate-600">
              Article Body * (min 20 chars)
            </label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              SEO Meta Description
            </label>
            <input
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2 pt-6 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Featured Article
          </label>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          Save Article
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
            <Newspaper size={18} className="text-brand-secondary" />
            All Articles ({articles.length}) ·{" "}
            <span className="text-xs font-normal text-slate-500">
              Pending Approval: {articles.filter((a) => a.status === "PENDING_APPROVAL").length} ·
              Total Views: {articles.reduce((acc, a) => acc + (Number(a.viewCount) || 0), 0)}
            </span>
          </h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="REJECTED">Rejected</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {articles
            .filter((a) => statusFilter === "ALL" || a.status === statusFilter)
            .map((art) => {
            const id = String(art.id);
            const aStatus = String(art.status);
            const pinned = Boolean(art.isPinned);
            const featured = Boolean(art.isFeatured);
            return (
              <div
                key={id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-brand-dark">
                    {String(art.title)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {String(art.category)} · {String(art.author)} ·{" "}
                    {Number(art.viewCount || 0)} views
                    {art.scheduledAt
                      ? ` · Scheduled: ${new Date(String(art.scheduledAt)).toLocaleString("en-IN")}`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                    {aStatus}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewArt(art)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    <Eye size={13} />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void adminService
                        .updateNews(id, { isPinned: !pinned })
                        .then(loadNews)
                    }
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      pinned
                        ? "bg-amber-100 text-amber-800"
                        : "border border-slate-200 text-slate-500"
                    }`}
                  >
                    <Pin size={13} />
                    {pinned ? "Pinned" : "Pin"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void adminService
                        .updateNews(id, { isFeatured: !featured })
                        .then(loadNews)
                    }
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      featured
                        ? "bg-blue-100 text-blue-800"
                        : "border border-slate-200 text-slate-500"
                    }`}
                  >
                    <Star size={13} />
                    {featured ? "Featured" : "Feature"}
                  </button>
                  {(aStatus === "PENDING_APPROVAL" || aStatus === "DRAFT" || aStatus === "REJECTED") && (
                    <button
                      type="button"
                      onClick={() => {
                        setApproveTarget(art);
                        setScheduleAt("");
                      }}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      Approve / Publish
                    </button>
                  )}
                  {aStatus === "PENDING_APPROVAL" && (
                    <button
                      type="button"
                      onClick={() => {
                        setRejectTarget(art);
                        setRejectReason("");
                      }}
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                    >
                      Reject
                    </button>
                  )}
                  {aStatus === "PUBLISHED" && (
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(id, "ARCHIVED")}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      <Archive size={13} />
                      Archive
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Preview Modal */}
      {previewArt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-brand-dark">
                {String(previewArt.title)}
              </h3>
              <button type="button" onClick={() => setPreviewArt(null)}>
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              {String(previewArt.category)} · By {String(previewArt.author)}
            </p>
            <p className="text-sm font-medium text-slate-700">
              {String(previewArt.excerpt)}
            </p>
            <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
              {String(previewArt.content)}
            </p>
          </div>
        </div>
      )}

      {/* Approve / Schedule Modal */}
      {approveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-brand-dark">
              Approve &quot;{String(approveTarget.title)}&quot;
            </h3>
            <div>
              <label className="text-xs font-medium text-slate-600">
                Optional Schedule Date/Time (leave blank to publish immediately)
              </label>
              <input
                type="datetime-local"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  void adminService
                    .approveNews(String(approveTarget.id), {
                      scheduledAt: scheduleAt
                        ? new Date(scheduleAt).toISOString()
                        : null,
                    })
                    .then(() => {
                      setApproveTarget(null);
                      setMessage("Article approved.");
                      return loadNews();
                    })
                    .catch((err) =>
                      setError(
                        err instanceof Error ? err.message : "Approval failed"
                      )
                    )
                }
                className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-brand-dark">
              Reject &quot;{String(rejectTarget.title)}&quot;
            </h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Provide editorial reason for rejection (min 5 chars)..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  void adminService
                    .rejectNews(String(rejectTarget.id), rejectReason)
                    .then(() => {
                      setRejectTarget(null);
                      setMessage("Article rejected.");
                      return loadNews();
                    })
                    .catch((err) =>
                      setError(
                        err instanceof Error ? err.message : "Rejection failed"
                      )
                    )
                }
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

