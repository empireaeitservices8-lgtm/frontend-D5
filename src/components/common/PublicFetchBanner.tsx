"use client";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

interface PublicFetchBannerProps {
  loading?: boolean;
  error?: string;
  loadingMessage?: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * Shared loading and retryable error banner for public data views so failed API
 * requests are surfaced cleanly instead of silently showing empty states.
 */
export default function PublicFetchBanner({
  loading = false,
  error = "",
  loadingMessage = "Loading...",
  onRetry,
  className = "mb-6",
}: PublicFetchBannerProps) {
  if (error && !loading) {
    return (
      <div
        role="alert"
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 ${className}`}
      >
        <span className="flex items-center gap-2.5">
          <AlertCircle size={18} className="shrink-0 text-amber-700" />
          <span>{error}</span>
        </span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-800"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        )}
      </div>
    );
  }

  if (loading && loadingMessage) {
    return (
      <div
        className={`flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-500 ${className}`}
      >
        <Loader2 size={16} className="animate-spin text-brand-secondary" />
        <span>{loadingMessage}</span>
      </div>
    );
  }

  return null;
}

