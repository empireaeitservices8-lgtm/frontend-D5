"use client";

import { useEffect, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";

export default function AdminPaymentsPage() {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .listPayments()
      .then(setItems)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Unable to load payments."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Payments & Invoices
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track payment confirmations, transaction references, and invoice
          records.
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
            Loading payment history...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No payment attempts recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Provider / Ref</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((p) => {
                  const user = p.user as Record<string, string> | undefined;
                  return (
                    <tr key={String(p.id)}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-dark">
                          {user?.fullName || "User"}
                        </p>
                        <p className="text-xs text-slate-500">{user?.email}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-brand-dark">
                        {String(p.currency)} {Number(p.amount).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p>
                          {String(p.provider)}
                          {(p.isTestPayment ?? p.isTestMode) ? " (Test)" : ""}
                        </p>
                        <p className="text-slate-400">
                          {String(p.transactionRef || p.invoiceNumber || "-")}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          {String(p.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(String(p.createdAt)).toLocaleString("en-IN")}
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

