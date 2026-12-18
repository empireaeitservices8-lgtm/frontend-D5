"use client";

import { useEffect, useState } from "react";
import {
  History,
  Loader2,
  AlertCircle,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";

type AuditLogItem = Awaited<
  ReturnType<typeof adminService.listAuditLogs>
>["items"][number];

const MODULE_LABELS: Record<string, string> = {
  User: "Users",
  Job: "Jobs",
  JobApplication: "Applications",
  CredentialDocument: "Credential Verification",
  EmployerVerificationDocument: "Employer Verification",
  MembershipPlan: "Membership Plans",
  Subscription: "Subscriptions",
  Event: "Events & Courses",
  Course: "Events & Courses",
  NewsArticle: "News",
  PlatformSetting: "Platform Settings",
  SupportTicket: "Support",
  UserReport: "Moderation Reports",
  UserBlock: "Messaging Safety",
};

const SENSITIVE_KEY_PATTERN =
  /password|token|secret|session|cookie|authorization|apikey|api_key|databaseurl|database_url|privatekey|private_key/i;

function formatLabel(key: string) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatActionTitle(action: string) {
  return action
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getActionBadge(action: string) {
  const upper = action.toUpperCase();
  if (upper.includes("REJECT") || upper.includes("REVOK") || upper.includes("SUSPEND") || upper.includes("BLOCK")) {
    return { label: "Restricted / Rejected", cls: "bg-red-50 text-red-700 border-red-200" };
  }
  if (upper.includes("APPROV") || upper.includes("VERIF") || upper.includes("ACTIVAT")) {
    return { label: "Approved / Verified", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  }
  if (upper.includes("SUBMIT") || upper.includes("RESUBMIT") || upper.includes("PENDING")) {
    return { label: "Submitted", cls: "bg-amber-50 text-amber-800 border-amber-200" };
  }
  return { label: "Completed", cls: "bg-slate-100 text-slate-700 border-slate-200" };
}

function formatMetadataValue(value: unknown, key = ""): string {
  if (SENSITIVE_KEY_PATTERN.test(key)) return "[REDACTED]";
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) && !Number.isNaN(Date.parse(value))) {
      return new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.length === 0 ? "None" : value.map((v) => formatMetadataValue(v)).join(", ");
  }
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => `${formatLabel(k)}: ${formatMetadataValue(v, k)}`)
      .join(" · ");
  }
  return String(value);
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [entityType, setEntityType] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => window.clearTimeout(id);
  }, [search]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setLoading(true);
      adminService
        .listAuditLogs({
          entityType: entityType || undefined,
          search: debouncedSearch.trim() || undefined,
          page,
        })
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
  }, [entityType, debouncedSearch, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Audit Logs
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Immutable log of security-sensitive administrative and moderation
          actions with formatted event details.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mr-2 inline" />
          {error}
        </div>
      )}

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_240px]">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by action, actor name, email, or record ID..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>
        <select
          aria-label="Filter audit logs by module"
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="">All Modules</option>
          <option value="User">Users</option>
          <option value="Job">Jobs</option>
          <option value="CredentialDocument">Credential Verification</option>
          <option value="EmployerVerificationDocument">
            Employer Verification
          </option>
          <option value="MembershipPlan">Membership Plans</option>
          <option value="Subscription">Subscriptions</option>
          <option value="Event">Events & Courses</option>
          <option value="PlatformSetting">Platform Settings</option>
          <option value="UserReport">Moderation Reports</option>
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
              const badge = getActionBadge(log.action);
              const moduleName = MODULE_LABELS[log.entityType] || log.entityType;
              const metadataEntries = log.metadata
                ? Object.entries(log.metadata)
                : [];
              const isExpanded = expandedId === log.id;
              const summaryReason =
                typeof log.metadata?.reason === "string"
                  ? log.metadata.reason
                  : typeof log.metadata?.title === "string"
                    ? log.metadata.title
                    : null;

              return (
                <div key={log.id} className="px-5 py-4 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <History size={15} className="shrink-0 text-brand-secondary" />
                        <span className="font-semibold text-brand-dark">
                          {formatActionTitle(log.action)}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                          {moduleName}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span>
                          <strong className="font-medium text-slate-700">Actor:</strong>{" "}
                          {log.actor?.fullName || "System"}{" "}
                          {log.actor?.role && (
                            <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              {log.actor.role.replaceAll("_", " ")}
                            </span>
                          )}
                        </span>
                        <span>
                          <strong className="font-medium text-slate-700">Affected Record:</strong>{" "}
                          {log.entityType}
                          {log.entityId ? ` (${log.entityId.slice(0, 8)}…)` : ""}
                        </span>
                      </div>

                      {summaryReason && (
                        <p className="text-xs text-slate-600">
                          <strong className="font-medium text-slate-700">Details:</strong>{" "}
                          {summaryReason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="whitespace-nowrap text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                      </span>
                      {(metadataEntries.length > 0 || log.entityId) && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : log.id)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          {isExpanded ? (
                            <>
                              Hide Details <ChevronUp size={13} />
                            </>
                          ) : (
                            <>
                              View Details <ChevronDown size={13} />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Actor Email
                        </p>
                        <p className="mt-0.5 break-all text-slate-700">
                          {log.actor?.email || "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Record Identifier
                        </p>
                        <p className="mt-0.5 break-all font-mono text-[11px] text-slate-700">
                          {log.entityId || "—"}
                        </p>
                      </div>
                      {metadataEntries.map(([key, value]) => (
                        <div key={key}>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            {formatLabel(key)}
                          </p>
                          <p className="mt-0.5 break-words text-slate-700">
                            {formatMetadataValue(value, key)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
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
