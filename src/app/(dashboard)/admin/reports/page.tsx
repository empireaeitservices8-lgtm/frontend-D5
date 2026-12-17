"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, FileSpreadsheet, Loader2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";

export default function AdminReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState<Awaited<
    ReturnType<typeof adminService.getReports>
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getReports({
        from: from || undefined,
        to: to || undefined,
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadReports(), 0);
    return () => window.clearTimeout(id);
  }, [loadReports]);

  async function handleExportCsv() {
    try {
      const url = adminService.getReportCsvUrl({
        from: from || undefined,
        to: to || undefined,
      });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Unable to export CSV report.");
      const blob = await res.blob();
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `d5-connect-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 60_000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV export failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Filter platform metrics by date range and export structured CSV
            reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleExportCsv()}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mr-2 inline" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <div>
          <label className="text-xs font-medium text-slate-600">From Date</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 block rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600">To Date</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 block rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
          Generating reports...
        </div>
      ) : data ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Users by Role", map: data.usersByRole },
            { title: "Jobs by Status", map: data.jobsByStatus },
            { title: "Applications by Status", map: data.applicationsByStatus },
            { title: "Credentials by Status", map: data.verificationsByStatus },
            { title: "Subscriptions by Status", map: data.subscriptionsByStatus },
          ].map((block) => (
            <div
              key={block.title}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
                <FileSpreadsheet size={17} className="text-brand-secondary" />
                {block.title}
              </h2>
              <div className="mt-4 space-y-2 text-sm">
                {Object.keys(block.map).length === 0 ? (
                  <p className="text-xs text-slate-400">No records in range</p>
                ) : (
                  Object.entries(block.map).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between border-b border-slate-50 py-1.5"
                    >
                      <span className="text-slate-600">{k}</span>
                      <span className="font-semibold text-brand-dark">{v}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-brand-dark">
              Confirmed Payments
            </h2>
            <p className="mt-4 text-xs text-slate-500">Transactions Count</p>
            <p className="text-2xl font-semibold text-brand-dark">
              {data.confirmedPayments.count}
            </p>
            <p className="mt-3 text-xs text-slate-500">Total Revenue</p>
            <p className="text-2xl font-semibold text-emerald-700">
              INR {data.confirmedPayments.totalAmount.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

