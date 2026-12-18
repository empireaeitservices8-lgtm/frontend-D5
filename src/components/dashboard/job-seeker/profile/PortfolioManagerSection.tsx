"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderOpen,
  Plus,
  Trash2,
  Eye,
  Globe,
  Lock,
  Sparkles,
  Star,
  Users,
  BadgeCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Pencil,
} from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";

interface PortfolioItemDto {
  id: string;
  title: string;
  category: string;
  description: string;
  url: string;
  isPublished: boolean;
  sortOrder: number;
}

interface PortfolioPayloadDto {
  profileId: string;
  fullName: string;
  designation: string;
  specialty: string;
  isVerified: boolean;
  isPublished: boolean;
  visibleToEmployers: boolean;
  connectionCount: number;
  rating: number;
  reviewCount: number;
  entitlements: {
    planName: string | null;
    canPublishPortfolio: boolean;
    isFeaturedEligible: boolean;
  };
  items: PortfolioItemDto[];
}

export default function PortfolioManagerSection() {
  const [data, setData] = useState<PortfolioPayloadDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPortfolio = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<PortfolioPayloadDto>("/job-seeker/portfolio");
      setData(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load portfolio details."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void loadPortfolio(), 0);
    return () => window.clearTimeout(id);
  }, [loadPortfolio]);

  async function handleSaveItem() {
    if (!title.trim() || !description.trim() || busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const body = {
        title: title.trim(),
        category: category.trim() || undefined,
        description: description.trim(),
        url: url.trim() || undefined,
        isPublished: true,
      };
      if (editingId) {
        await apiRequest(`/job-seeker/portfolio/items/${encodeURIComponent(editingId)}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
        setMessage("Portfolio item updated.");
      } else {
        await apiRequest("/job-seeker/portfolio/items", {
          method: "POST",
          body: JSON.stringify(body),
        });
        setMessage("Portfolio item added.");
      }
      setEditingId(null);
      setTitle("");
      setCategory("");
      setDescription("");
      setUrl("");
      await loadPortfolio();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save portfolio item."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteItem(id: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await apiRequest(`/job-seeker/portfolio/items/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setMessage("Portfolio item removed.");
      await loadPortfolio();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to remove portfolio item."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePublish(nextPublish: boolean) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await apiRequest("/job-seeker/portfolio/publish", {
        method: "PATCH",
        body: JSON.stringify({ publish: nextPublish }),
      });
      setMessage(
        nextPublish
          ? "Your public portfolio is now published in the directory."
          : "Your public portfolio has been unpublished."
      );
      await loadPortfolio();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to update portfolio visibility."
      );
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item: PortfolioItemDto) {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDescription(item.description);
    setUrl(item.url);
    setError("");
    setMessage("");
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin text-emerald-700" />
          Loading portfolio settings...
        </div>
      </section>
    );
  }

  if (!data) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <FolderOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                Public Professional Portfolio
              </h2>
              {data.entitlements.isFeaturedEligible && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  <Sparkles size={12} />
                  Featured Eligible
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Showcase clinical case work, publications, and achievements.
              Private resumes, emails, phones, and documents stay hidden.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data.isPublished && (
            <Link
              href={`/professionals/${data.profileId}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Eye size={14} />
              Preview Public Portfolio
            </Link>
          )}
          {data.entitlements.canPublishPortfolio && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleTogglePublish(!data.isPublished)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                data.isPublished
                  ? "bg-slate-700 hover:bg-slate-800"
                  : "bg-emerald-700 hover:bg-emerald-800"
              }`}
            >
              {data.isPublished ? <Lock size={14} /> : <Globe size={14} />}
              {data.isPublished ? "Unpublish Portfolio" : "Publish Portfolio"}
            </button>
          )}
        </div>
      </div>

      {/* Live Portfolio Metrics */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500">
            <Users size={14} className="text-emerald-700" />
            Connections
          </div>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {data.connectionCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500">
            <Star size={14} className="text-amber-500" />
            Employer Rating
          </div>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {data.reviewCount > 0
              ? `${data.rating.toFixed(1)} (${data.reviewCount})`
              : "No reviews yet"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500">
            <BadgeCheck size={14} className="text-emerald-700" />
            Membership Tier
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {data.entitlements.planName || "No active paid plan"}
          </p>
        </div>
      </div>

      {message && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}
      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {!data.entitlements.canPublishPortfolio ? (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
          Your current membership ({data.entitlements.planName || "Free / Basic"})
          includes a basic profile only. Upgrade to{" "}
          <strong>Job Seeker Standard</strong> or{" "}
          <strong>Job Seeker Premium</strong> to create portfolio entries and
          publish to the public healthcare directory.{" "}
          <Link
            href="/job-seeker/membership"
            className="font-semibold text-emerald-800 underline"
          >
            Upgrade Membership
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {/* Add / Edit Item */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-800">
              {editingId ? "Edit Portfolio Entry" : "Add Portfolio Entry"}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Project, clinical case, or publication title *"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500"
              />
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Category (e.g. Case Study, Research, Award)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500"
              />
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize impact, responsibilities, and clinical outcomes *"
              className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs outline-none focus:border-emerald-500"
            />
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Optional reference URL (https://...)"
                className="min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500"
              />
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle("");
                    setCategory("");
                    setDescription("");
                    setUrl("");
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="button"
                disabled={busy || !title.trim() || description.trim().length < 10}
                onClick={() => void handleSaveItem()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                <Plus size={14} />
                {editingId ? "Update Entry" : "Add Portfolio Entry"}
              </button>
            </div>
          </div>

          {/* Items List */}
          {data.items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              No portfolio items added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      {item.category && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-600">
                          {item.category}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      aria-label="Edit portfolio item"
                      onClick={() => startEdit(item)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete portfolio item"
                      onClick={() => void handleDeleteItem(item.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

