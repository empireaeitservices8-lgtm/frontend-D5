"use client";

import { useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { memberNewsService } from "@/services/memberNewsService";

interface BookmarkArticleButtonProps {
  articleId: string;
  initialBookmarked?: boolean;
}

export default function BookmarkArticleButton({
  articleId,
  initialBookmarked = false,
}: BookmarkArticleButtonProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function handleToggle() {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      if (bookmarked) {
        await memberNewsService.removeBookmark(articleId);
        setBookmarked(false);
        setNotice("Removed from saved articles.");
      } else {
        await memberNewsService.bookmarkArticle(articleId);
        setBookmarked(true);
        setNotice("Saved to your reading bookmarks.");
      }
    } catch {
      setNotice("Sign in as a member to bookmark articles.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={() => void handleToggle()}
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
          bookmarked
            ? "border-emerald-300 bg-emerald-50 text-brand-primary"
            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        {bookmarked ? <Check size={14} /> : <Bookmark size={14} />}
        {bookmarked ? "Bookmarked" : "Bookmark Article"}
      </button>
      {notice && <span className="text-[11px] text-slate-500">{notice}</span>}
    </div>
  );
}

