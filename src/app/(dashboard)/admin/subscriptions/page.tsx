"use client";

import { useEffect, useState } from "react";
import { Loader2, AlertCircle, Ban, ShieldOff } from "lucide-react";
import { adminService } from "@/services/adminService";

export default function AdminSubscriptionsPage() {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadSubscriptions() {
    try {
      const data = await adminService.listSubscriptions();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load subscriptions."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadSubscriptions(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleStatusChange(
    id: string,
    status: "CANCELLED" | "REVOKED"
  ) {
    setBusyId(id);
    setError("");
    try {
      await adminService.updateSubscriptionStatus(id, { status });
      await loadSubscriptions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update subscription."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Subscriptions
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect purchased benefit snapshots, quota consumption, test isolation,
          cancellation, and entitlement revocation.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mr-2 inline" />
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
            Loading subscriptions...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No subscription records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3">Subscriber</th>
                  <th className="px-4 py-3">Snapshot Plan</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">End Date</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((sub) => {
                  const id = String(sub.id);
                  const user = sub.user as Record<string, string> | undefined;
                  const plan = sub.plan as Record<string, string> | undefined;
                  const status = String(sub.status);
                  const canManage =
                    status === "ACTIVE" || status === "SCHEDULED";
                  return (
                    <tr key={id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-dark">
                          {user?.fullName || "User"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {user?.email || "—"} ({user?.role})
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-medium text-brand-dark">
                          {String(sub.planNameSnapshot || plan?.name || "-")} · ₹
                          {Number(sub.priceSnapshot ?? sub.pricePaid ?? 0).toLocaleString("en-IN")}
                        </p>
                        <p className="text-slate-500">
                          {String(sub.durationMonthsSnapshot ?? 1)} mo{" "}
                          {Boolean(sub.isTestSubscription) && (
                            <span className="ml-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                              TEST
                            </span>
                          )}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {user?.role === "JOB_SEEKER"
                          ? `Apps: ${String(sub.applicationsUsed ?? 0)} / ${
                              sub.isUnlimitedApplicationsSnapshot
                                ? "∞"
                                : String(sub.applicationLimitSnapshot ?? 0)
                            }`
                          : `Jobs: ${String(sub.jobPostsUsed ?? 0)} used, ${String(
                              sub.jobPostsReserved ?? 0
                            )} res / ${
                              sub.isUnlimitedJobPostsSnapshot
                                ? "∞"
                                : String(sub.jobPostLimitSnapshot ?? 0)
                            }`}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700"
                              : status === "SCHEDULED"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {sub.endsAt
                          ? new Date(String(sub.endsAt)).toLocaleDateString(
                              "en-IN"
                            )
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {canManage ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={busyId === id}
                              onClick={() =>
                                void handleStatusChange(id, "CANCELLED")
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                              <Ban size={12} />
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={busyId === id}
                              onClick={() =>
                                void handleStatusChange(id, "REVOKED")
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
                            >
                              <ShieldOff size={12} />
                              Revoke
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
