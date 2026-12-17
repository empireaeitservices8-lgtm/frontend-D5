"use client";

import { useState } from "react";
import {
  Share2,
  Link2,
  Check,
} from "lucide-react";

interface ShareArticleProps {
  title: string;
}

export default function ShareArticle({
  title,
}: ShareArticleProps) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(
        window.location.href
      );

      setCopied(true);
      setMessage("Article link copied.");
    } catch {
      setMessage("Please copy the browser URL.");
    }
  }

  async function shareArticle() {
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          url: window.location.href,
        });
      } else {
        await copyLink();
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        return;
      }

      setMessage("Unable to share the article.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">

        <button
          type="button"
          onClick={shareArticle}
          className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Share2 size={17} />
          Share Article
        </button>

        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-600 hover:bg-emerald-50"
        >
          {copied ? (
            <Check size={17} />
          ) : (
            <Link2 size={17} />
          )}

          {copied ? "Copied" : "Copy Link"}
        </button>

      </div>

      {message && (
        <p
          role="status"
          className="mt-3 text-xs text-brand-secondary"
        >
          {message}
        </p>
      )}
    </div>
  );
}