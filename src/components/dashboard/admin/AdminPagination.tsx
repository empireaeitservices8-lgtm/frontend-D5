"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface AdminPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  itemCount: number;
  onPageChange: (nextPage: number) => void;
}

/**
 * Shared pagination bar for Admin tables and audit logs.
 */
export default function AdminPagination({
  page,
  totalPages,
  total,
  itemCount,
  onPageChange,
}: AdminPaginationProps) {
  if (totalPages <= 1 && total <= itemCount) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-xs text-slate-600">
      <p>
        Showing <span className="font-semibold text-brand-dark">{itemCount}</span> of{" "}
        <span className="font-semibold text-brand-dark">{total}</span> records · Page{" "}
        <span className="font-semibold text-brand-dark">{page}</span> of{" "}
        <span className="font-semibold text-brand-dark">{Math.max(1, totalPages)}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft size={14} />
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

