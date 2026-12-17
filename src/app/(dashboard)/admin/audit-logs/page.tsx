"use client";

import { useEffect, useState } from "react";
import { History, Loader2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  const [entityType, setEntityType] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setLoading(true);
      adminService
        .listAuditLogs({ entityType: entityType || undefined, page })
        .then((res) => {
          setLogs(res.items);
          setTotal(res.total);
          setTotalPages(res.totalPages || 1);
        })
        .catch((err) =>
          setError(
            err instanceof Error ? err.message : "Unable to load audit logs."
          )
        )
        .finally(() => setLoading(false));
    }, 0);
    return () => window.clearTimeout(id);
  }, [entityType, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Audit Logs
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Immutable log of security-sensitive administrative and moderation
          actions.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mr-2 inline" />
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <select
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="">All Entity Types</option>
          <option value="User">User</option>
          <option value="Job">Job</option>
          <option value="CredentialDocument">Credential Verification</option>
          <option value="EmployerVerificationDocument">
            Employer Verification
          </option>
          <option value="MembershipPlan">Membership Plan</option>
          <option value="PlatformSetting">Platform Setting</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
            Loading audit trail...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No audit events recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map((log) => {
              const actor = log.actor as Record<string, string> | undefined;
              return (
                <div
                  key={String(log.id)}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-brand-dark">
                      <History size={14} className="mr-1.5 inline text-brand-secondary" />
                      {String(log.action)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {String(log.entityType)}
                      {log.entityId ? ` · ${String(log.entityId)}` : ""} · Actor:{" "}
                      {actor?.fullName || "System"} ({actor?.email || ""})
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(String(log.createdAt)).toLocaleString("en-IN")}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {!loading && logs.length > 0 && (
          <AdminPagination
            page={page}
            totalPages={totalPages}
            total={total}
            itemCount={logs.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}

