"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";

type AdminUser = Awaited<
  ReturnType<typeof adminService.listUsers>
>["items"][number];

export default function AdminUsersView({
  role,
  title,
  subtitle,
}: {
  role: "JOB_SEEKER" | "EMPLOYER";
  title: string;
  subtitle: string;
}) {
  const [users, setUsers] = useState<AdminUser[]>([]);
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

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminService.listUsers({
        role,
        status: statusFilter || undefined,
        search: debouncedSearch.trim() || undefined,
        page,
        limit: 50,
      });
      setUsers(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, [role, statusFilter, debouncedSearch, page]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadUsers(), 0);
    return () => window.clearTimeout(id);
  }, [loadUsers]);

  async function handleStatusChange(
    user: AdminUser,
    nextStatus: "ACTIVE" | "SUSPENDED"
  ) {
    const reason =
      nextStatus === "SUSPENDED"
        ? window.prompt(`Reason for suspending ${user.fullName}:`) || undefined
        : "Reactivated by Super Admin";
    if (nextStatus === "SUSPENDED" && reason === undefined) return;
    setActionId(user.id);
    setError("");
    setMessage("");
    try {
      await adminService.updateUserStatus(user.id, nextStatus, reason);
      await loadUsers();
      setMessage(`${user.fullName} status updated to ${nextStatus}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update user status."
      );
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void loadUsers()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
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
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700"
        >
          <option value="">All Account Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
            Loading accounts...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No matching accounts found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3">User / Organization</th>
                  <th className="px-4 py-3">Email & Phone</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const verification =
                    role === "EMPLOYER"
                      ? user.employerProfile?.verificationStatus || "PENDING"
                      : user.jobSeekerProfile?.verificationStatus || "PENDING";
                  return (
                    <tr key={user.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-dark">
                          {role === "EMPLOYER" && user.employerProfile
                            ? user.employerProfile.organizationName
                            : user.fullName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {role === "EMPLOYER"
                            ? `${user.fullName} · ${user.employerProfile?.organizationType || ""}`
                            : `${user.jobSeekerProfile?.designation || "Healthcare Professional"} ${user.jobSeekerProfile?.specialty ? `· ${user.jobSeekerProfile.specialty}` : ""}`}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p>{user.email}</p>
                        {user.phone && <p className="text-slate-400">{user.phone}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          <ShieldCheck size={13} />
                          {verification}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            user.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700"
                              : user.status === "SUSPENDED"
                                ? "bg-red-50 text-red-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {user.status !== "SUSPENDED" ? (
                          <button
                            type="button"
                            disabled={actionId === user.id}
                            onClick={() =>
                              void handleStatusChange(user, "SUSPENDED")
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <UserX size={13} />
                            Suspend
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={actionId === user.id}
                            onClick={() =>
                              void handleStatusChange(user, "ACTIVE")
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            <UserCheck size={13} />
                            Reactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!loading && users.length > 0 && (
          <AdminPagination
            page={page}
            totalPages={totalPages}
            total={total}
            itemCount={users.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

