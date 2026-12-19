"use client";

import { AlertCircle, Download, Loader2, X } from "lucide-react";

interface PrivateDocumentPreviewModalProps {
  title: string;
  subtitle: string;
  previewUrl: string | null;
  mimeType: string;
  loading: boolean;
  error: string;
  downloading?: boolean;
  onDownload: () => void;
  onClose: () => void;
}

export function PrivateDocumentPreviewModal({
  title,
  subtitle,
  previewUrl,
  mimeType,
  loading,
  error,
  downloading = false,
  onDownload,
  onClose,
}: PrivateDocumentPreviewModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${title}`}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-brand-dark">
              {title}
            </h3>
            <p className="truncate text-xs text-slate-500">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading || downloading}
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download size={14} />
              Download
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-50 p-4">
          {loading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 size={24} className="animate-spin text-brand-secondary" />
              <span>Loading secure document...</span>
            </div>
          ) : error ? (
            <div className="mx-auto max-w-lg rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              <div className="flex items-start gap-2.5">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Document Unavailable</p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
            </div>
          ) : previewUrl && mimeType.startsWith("image/") ? (
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={title}
                className="max-h-[70vh] w-auto rounded-lg border border-slate-200 bg-white object-contain"
              />
            </div>
          ) : previewUrl && mimeType === "application/pdf" ? (
            <iframe
              src={previewUrl}
              title={title}
              className="h-[70vh] w-full rounded-lg border border-slate-200 bg-white"
            />
          ) : previewUrl ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Inline preview is unavailable for this file type ({mimeType || "unknown"}). Use Download above to inspect it.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

