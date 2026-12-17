"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Star,
  CheckCircle2,
  AlertCircle,
  Loader2,
  XCircle,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";

type AdminJob = Awaited<
  ReturnType<typeof adminService.listJobs>
>["items"][number];

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => window.clearTimeout(id);
  }, [search]);

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminService.listJobs({
        search: debouncedSearch.trim() || undefined,
        status: statusFilter || undefined,
        page,
      });
      setJobs(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadJobs(), 0);
    return () => window.clearTimeout(id);
  }, [loadJobs]);

  async function moderate(
    job: AdminJob,
    payload: { status?: string; isFeatured?: boolean; defaultReason: string }
  ) {
    const reason =
      window.prompt("Moderation reason (recorded in audit log):", payload.defaultReason) ||
      "";
    if (!reason.trim()) return;
    setActionId(job.id);
    setError("");
    setMessage("");
    try {
      await adminService.moderateJob(job.id, {
        status: payload.status,
        isFeatured: payload.isFeatured,
        reason: reason.trim(),
      });
      await loadJobs();
      setMessage(`Moderation saved for "${job.title}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to moderate job.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Jobs Moderation
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review job listings, manage featured placements, or close policy
          violations.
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
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job title, specialty, or employer..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="PAUSED">Paused</option>
          <option value="CLOSED">Closed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
            Loading jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No jobs found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3">Job & Organization</th>
                  <th className="px-4 py-3">Location & Specialty</th>
                  <th className="px-4 py-3">Apps</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-dark">
                        {job.title}
                        {job.isFeatured && (
                          <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            Featured
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">
                        {job.employer.organizationName} (
                        {job.employer.verificationStatus})
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>{job.specialty}</p>
                      <p className="text-slate-400">
                        {job.city}, {job.state}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-brand-dark">
                      {job.applicationsCount}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {job.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={actionId === job.id}
                          onClick={() =>
                            void moderate(job, {
                              isFeatured: !job.isFeatured,
                              defaultReason: job.isFeatured
                                ? "Removed from featured spotlight"
                                : "Promoted to featured jobs",
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          <Star size={13} />
                          {job.isFeatured ? "Unfeature" : "Feature"}
                        </button>
                        {job.status !== "CLOSED" && (
                          <button
                            type="button"
                            disabled={actionId === job.id}
                            onClick={() =>
                              void moderate(job, {
                                status: "CLOSED",
                                defaultReason:
                                  "Listing closed by platform moderation",
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            <XCircle size={13} />
                            Close
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && jobs.length > 0 && (
          <AdminPagination
            page={page}
            totalPages={totalPages}
            total={total}
            itemCount={jobs.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

