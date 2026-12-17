"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FolderCog, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

export default function AdminContentPage() {
  const [sections, setSections] = useState<Array<Record<string, unknown>>>([]);
  const [key, setKey] = useState("homepage_banner");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [body, setBody] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadContent() {
    try {
      const data = await adminService.listContent();
      setSections(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load content sections."
      );
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadContent(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await adminService.saveContent({
        key: key.trim(),
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        body: body.trim() || null,
        isActive,
      });
      await loadContent();
      setMessage(`Content section "${key}" saved.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save content section."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Content Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update public homepage banners, announcements, FAQ sections, and
          contact blocks.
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
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
          <FolderCog size={18} className="text-brand-secondary" />
          Save Content Section
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Section Key *
            </label>
            <input
              required
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="e.g., homepage_banner, announcement, faq, contact"
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              Subtitle
            </label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">Body</label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Section Active on Public Website
          </label>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Save size={15} />
          Save Section
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-brand-dark">
          Existing Sections ({sections.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {sections.map((s) => (
            <div
              key={String(s.id)}
              className="flex items-center justify-between py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-brand-dark">
                  {String(s.key)} — {String(s.title)}
                </p>
                {Boolean(s.subtitle) && (
                  <p className="text-xs text-slate-500">{String(s.subtitle)}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setKey(String(s.key));
                  setTitle(String(s.title));
                  setSubtitle(s.subtitle ? String(s.subtitle) : "");
                  setBody(s.body ? String(s.body) : "");
                  setIsActive(Boolean(s.isActive));
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

