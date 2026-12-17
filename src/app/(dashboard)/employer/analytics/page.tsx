"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  BriefcaseBusiness,
  ClipboardList,
  CheckCircle2,
  UserCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { employerService } from "@/services/employerService";

export default function EmployerAnalyticsPage() {
  const [data, setData] = useState<Awaited<
    ReturnType<typeof employerService.getAnalytics>
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    employerService
      .getAnalytics()
      .then(setData)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Unable to load analytics."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading recruitment analytics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <AlertCircle size={18} className="mr-2 inline" />
        {error || "Unable to load analytics."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Recruitment Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time hiring funnel, conversion rates, and per-job performance.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <BriefcaseBusiness size={22} className="text-emerald-700" />
          <p className="mt-3 text-xs text-slate-500">Total Jobs</p>
          <p className="mt-1 text-2xl font-semibold text-brand-dark">
            {data.summary.totalJobs}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ClipboardList size={22} className="text-blue-700" />
          <p className="mt-3 text-xs text-slate-500">Total Applications</p>
          <p className="mt-1 text-2xl font-semibold text-brand-dark">
            {data.summary.totalApplications}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <UserCheck size={22} className="text-amber-700" />
          <p className="mt-3 text-xs text-slate-500">Shortlisting Rate</p>
          <p className="mt-1 text-2xl font-semibold text-brand-dark">
            {data.summary.shortlistingRate}%
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <CheckCircle2 size={22} className="text-emerald-700" />
          <p className="mt-3 text-xs text-slate-500">Selection Rate</p>
          <p className="mt-1 text-2xl font-semibold text-brand-dark">
            {data.summary.selectionRate}%
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
            <BarChart3 size={20} className="text-brand-secondary" />
            Recruitment Funnel
          </h2>
          <div className="mt-5 space-y-3">
            {data.funnel.map((stage) => {
              const max = Math.max(1, data.funnel[0]?.count || 1);
              const width = Math.round((stage.count / max) * 100);
              return (
                <div key={stage.stage}>
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>{stage.stage}</span>
                    <span>{stage.count}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-slate-100">
                    <div
                      className="h-2.5 rounded-full bg-brand-primary"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-brand-dark">
            Interview Outcomes
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-4">
            {Object.entries(data.interviewStatistics).map(([key, count]) => (
              <div
                key={key}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <p className="text-xs font-medium text-slate-500">{key}</p>
                <p className="mt-1 text-2xl font-semibold text-brand-dark">
                  {count}
                </p>
              </div>
            ))}
          </div>

          <h3 className="mt-6 text-sm font-semibold text-brand-dark">
            Applications Over Time
          </h3>
          {data.applicationsOverTime.length > 0 ? (
            <div className="mt-3 space-y-2">
              {data.applicationsOverTime.slice(-7).map((entry) => (
                <div
                  key={entry.date}
                  className="flex items-center justify-between text-xs text-slate-600"
                >
                  <span>{entry.date}</span>
                  <span className="font-semibold text-brand-dark">
                    {entry.count} applications
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No time-series data yet.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-brand-dark">
          Job Performance
        </h2>
        {data.jobPerformance.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4">Job Title</th>
                  <th className="py-3 pr-4">Specialty</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Vacancies</th>
                  <th className="py-3">Applications</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.jobPerformance.map((row) => (
                  <tr key={row.jobId}>
                    <td className="py-3 pr-4 font-medium text-brand-dark">
                      {row.title}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{row.specialty}</td>
                    <td className="py-3 pr-4 text-xs font-semibold">
                      {row.status}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{row.vacancies}</td>
                    <td className="py-3 font-semibold text-emerald-700">
                      {row.applicationsCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No job performance records available yet.
          </p>
        )}
      </section>
    </div>
  );
}

