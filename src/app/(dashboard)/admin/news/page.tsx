"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Newspaper, Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<Array<Record<string, unknown>>>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Healthcare Policy");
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
        <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
          <Newspaper size={18} className="text-brand-secondary" />
          All Articles ({articles.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {articles.map((art) => {
            const id = String(art.id);
            const aStatus = String(art.status);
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
                    {String(art.category)} · {String(art.author)} · Slug:{" "}
                    {String(art.slug)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                    {aStatus}
                  </span>
                  {aStatus !== "PUBLISHED" ? (
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(id, "PUBLISHED")}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleTogglePublish(id, "DRAFT")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      Unpublish
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

