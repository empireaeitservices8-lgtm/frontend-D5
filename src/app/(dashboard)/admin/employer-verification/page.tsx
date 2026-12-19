"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import { PrivateDocumentPreviewModal } from "@/components/dashboard/common/PrivateDocumentPreviewModal";

type OrgDoc = Awaited<
  ReturnType<typeof adminService.listEmployerVerifications>
>["items"][number];

export default function AdminEmployerVerificationPage() {
  const [items, setItems] = useState<OrgDoc[]>([]);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<OrgDoc | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMimeType, setPreviewMimeType] = useState<string>("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search), 350);
    return () => window.clearTimeout(id);
  }, [search]);

  const loadQueue = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminService.listEmployerVerifications({
        status: statusFilter || undefined,
        search: debouncedSearch.trim() || undefined,
      });
      setItems(res.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load employer verification queue."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadQueue(), 0);
    return () => window.clearTimeout(id);
  }, [loadQueue]);

  async function handleReview(
    item: OrgDoc,
    status: "UNDER_REVIEW" | "VERIFIED" | "REJECTED"
  ) {
    let rejectionReason: string | undefined;
    if (status === "REJECTED") {
      const input = window.prompt(
        `Reason for rejecting "${item.title}" (${item.employer.organizationName}):`
      );
      if (!input || !input.trim()) return;
      rejectionReason = input.trim();
    }
    setActionId(item.id);
    setError("");
    setMessage("");
    try {
      await adminService.reviewEmployerVerification(item.id, {
        status,
        rejectionReason,
      });
      await loadQueue();
      setMessage(`Organization document "${item.title}" marked as ${status}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit review."
      );
    } finally {
      setActionId(null);
    }
  }

  function closePreviewModal() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewItem(null);
    setPreviewUrl(null);
    setPreviewMimeType("");
    setPreviewError("");
    setPreviewLoading(false);
  }

  async function handleViewDocument(item: OrgDoc) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewItem(item);
    setPreviewUrl(null);
    setPreviewMimeType(item.mimeType || "");
    setPreviewError("");
    setPreviewLoading(true);
    try {
      const blob = await adminService.downloadEmployerDoc(item.id, {
        preview: true,
      });
      const resolvedMime =
        blob.type || item.mimeType || "application/octet-stream";
      setPreviewMimeType(resolvedMime);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (err) {
      setPreviewError(
        err instanceof Error
          ? err.message
          : "Employer verification document is unavailable. Please request the employer to re-upload the document."
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleDownload(item: OrgDoc) {
    setDownloadingId(item.id);
    setError("");
    try {
      const blob = await adminService.downloadEmployerDoc(item.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = item.fileName || "employer-verification-document";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to download document."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Employer Verification Queue
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review hospital and healthcare organization registration certificates
          and licenses.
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

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_220px]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search organization, document title, registration #..."
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
          Loading organization queue...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No employer verification documents in this queue.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-brand-secondary">
                    {item.documentType.replace(/_/g, " ")}
                  </p>
                  <h2 className="mt-1 font-semibold text-brand-dark">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {item.employer.organizationName} ({item.employer.email})
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {item.status}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p>Type: {item.employer.organizationType}</p>
                <p>Location: {item.employer.location}</p>
                {item.registrationNumber && (
                  <p>Registration #: {item.registrationNumber}</p>
                )}
              </div>

              {item.rejectionReason && (
                <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                  Rejection Reason: {item.rejectionReason}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={previewLoading && previewItem?.id === item.id}
                  onClick={() => void handleViewDocument(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Eye size={13} />
                  View Document
                </button>
                <button
                  type="button"
                  disabled={downloadingId === item.id}
                  onClick={() => void handleDownload(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  {downloadingId === item.id ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Download size={13} />
                  )}
                  Download
                </button>
                <button
                  type="button"
                  disabled={actionId === item.id}
                  onClick={() => void handleReview(item, "UNDER_REVIEW")}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  <Clock size={13} />
                  Under Review
                </button>
                <button
                  type="button"
                  disabled={actionId === item.id}
                  onClick={() => void handleReview(item, "VERIFIED")}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-secondary"
                >
                  <ShieldCheck size={13} />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={actionId === item.id}
                  onClick={() => void handleReview(item, "REJECTED")}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <XCircle size={13} />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewItem && (
        <PrivateDocumentPreviewModal
          title={previewItem.title}
          subtitle={`${previewItem.employer.organizationName} • ${previewItem.fileName}`}
          previewUrl={previewUrl}
          mimeType={previewMimeType}
          loading={previewLoading}
          error={previewError}
          downloading={downloadingId === previewItem.id}
          onDownload={() => void handleDownload(previewItem)}
          onClose={closePreviewModal}
        />
      )}
    </div>
  );
}

