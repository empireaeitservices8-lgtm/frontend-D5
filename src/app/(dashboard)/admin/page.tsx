"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Building2,
  BriefcaseBusiness,
  ClipboardList,
  ShieldAlert,
  CreditCard,
  IndianRupee,
  Loader2,
  AlertCircle,
  History,
  BarChart3,
} from "lucide-react";
import { adminService } from "@/services/adminService";

export default function AdminOverviewPage() {
  const [data, setData] = useState<Awaited<
    ReturnType<typeof adminService.getOverview>
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .getOverview()
      .then(setData)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Unable to load admin overview."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading platform overview...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <AlertCircle size={18} className="mr-2 inline" />
        {error || "Unable to load admin overview."}
      </div>
    );
  }

  const s = data.stats;
  const revenueChart = data.monthlyRevenueChart ?? [];
  const maxRevenue = Math.max(1, ...revenueChart.map((m) => m.revenue));

  const cards = [
    {
      label: "Total Job Seekers",
      value: s.totalJobSeekers ?? 0,
      sub: `${s.verifiedProfessionals ?? 0} verified professionals`,
      icon: Users,
      href: "/admin/job-seekers",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total Employers",
      value: s.totalEmployers ?? 0,
      sub: `${s.verifiedEmployers ?? 0} verified organizations`,
      icon: Building2,
      href: "/admin/employers",
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Active & Expiring Subscriptions",
      value: s.activeSubscriptions ?? 0,
      sub: `${s.expiringSubscriptions ?? 0} expiring in 7 days (excl. test)`,
      icon: CreditCard,
      href: "/admin/subscriptions",
      color: "bg-purple-50 text-purple-700",
    },
    {
      label: "Pending Verifications",
      value:
        (s.pendingCredentials ?? 0) +
        (s.pendingEmployerVerifications ?? 0),
      sub: `${s.pendingCredentials ?? 0} professionals · ${s.pendingEmployerVerifications ?? 0} employers`,
      icon: ShieldAlert,
      href: "/admin/credential-verification",
      color: "bg-red-50 text-red-700",
    },
    {
      label: "Pending Job Approvals",
      value: s.pendingJobApprovals ?? 0,
      sub: `${s.publishedJobs ?? 0} live published jobs`,
      icon: BriefcaseBusiness,
      href: "/admin/jobs",
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Monthly Confirmed Revenue",
      value: `INR ${(s.monthlyConfirmedRevenue ?? 0).toLocaleString("en-IN")}`,
      sub: `Total excl. test: INR ${(s.confirmedRevenue ?? 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      href: "/admin/payments",
      color: "bg-emerald-50 text-emerald-800",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Super Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Platform health, moderation queues, verification activity, and
          confirmed revenue.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-300"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
              >
                <Icon size={22} />
              </div>
              <p className="mt-4 text-xs font-medium text-slate-500">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-semibold text-brand-dark">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/employer-verification"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Employer Verifications Pending</p>
            <p className="mt-1 text-xl font-semibold text-brand-dark">
              {s.pendingEmployerVerifications ?? 0}
            </p>
          </div>
          <Building2 size={20} className="text-brand-secondary" />
        </Link>
        <Link
          href="/admin/applications"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Applications & Events</p>
            <p className="mt-1 text-xl font-semibold text-brand-dark">
              {s.totalApplications ?? 0} apps · {s.upcomingEvents ?? 0} events
            </p>
          </div>
          <ClipboardList size={20} className="text-brand-secondary" />
        </Link>
        <Link
          href="/admin/audit-logs"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-300"
        >
          <div>
            <p className="text-xs text-slate-500">Audit Trail</p>
            <p className="mt-1 text-sm font-semibold text-brand-secondary">
              Inspect Admin Actions
            </p>
          </div>
          <History size={20} className="text-brand-secondary" />
        </Link>
      </section>

      {/* Monthly Confirmed Revenue Chart (Excl. Test Payments) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
              <BarChart3 size={19} className="text-brand-secondary" />
              Monthly Confirmed Revenue (Last 6 Months)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Verified paid transactions only (test payments excluded).
            </p>
          </div>
          <Link
            href="/admin/payments"
            className="text-xs font-semibold text-brand-secondary hover:underline"
          >
            View Payments
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {revenueChart.map((m) => {
            const pct = m.revenue > 0 ? Math.round((m.revenue / maxRevenue) * 100) : 0;
            return (
              <div
                key={m.month}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3"
              >
                <div className="flex h-24 items-end">
                  <div
                    className="w-full rounded-md bg-brand-primary transition-all"
                    style={{ height: `${m.revenue > 0 ? Math.max(10, pct) : 4}%` }}
                  />
                </div>
                <p className="mt-2 text-sm font-semibold text-brand-dark">
                  INR {m.revenue.toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-slate-500">
                  {m.label} · {m.count} tx
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-brand-dark">
            Recent Platform Activity
          </h2>
          <Link
            href="/admin/audit-logs"
            className="text-xs font-semibold text-brand-secondary hover:underline"
          >
            All Audit Logs
          </Link>
        </div>

        {data.recentActivity.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No administrative audit events recorded yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {data.recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-brand-dark">
                    {item.action}
                  </span>
                  <span className="ml-2 text-xs text-slate-500">
                    {item.entityType}
                    {item.entityId ? ` (${item.entityId.slice(0, 8)}...)` : ""} · by{" "}
                    {item.actorName}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(item.createdAt).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

