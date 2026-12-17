"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Mail,
  Phone,
  Clock,
  CalendarDays,
  Sliders,
  History,
  BadgeCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { adminService } from "@/services/adminService";
import AccountSettingsView from "@/components/dashboard/common/AccountSettingsView";

type AdminProfileDetails = Awaited<
  ReturnType<typeof adminService.getUserDetails>
>;

function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export default function AdminProfilePage() {
  const { user } = useAuth();
  const [details, setDetails] = useState<AdminProfileDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    adminService
      .getUserDetails(user.id)
      .then((res) => {
        if (active) setDetails(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load administrator profile."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const fullName = details?.fullName || user?.fullName || "Administrator";
  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Administrator Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View your administrator account identity, session details, and
            security controls.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Sliders size={16} />
            Platform Settings
          </Link>
          <Link
            href="/admin/audit-logs"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
          >
            <History size={16} />
            Audit Logs
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        {loading ? (
          <div className="flex items-center justify-center py-10 text-sm text-slate-500">
            <Loader2
              size={20}
              className="mr-2 animate-spin text-brand-secondary"
            />
            Loading administrator profile...
          </div>
        ) : (
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-xl font-bold text-brand-primary">
                {initials || "A"}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-xl font-semibold text-brand-dark">
                    {fullName}
                  </h2>
                  {(details?.isVerified ?? user?.isVerified) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <BadgeCheck size={14} />
                      Verified Admin
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-medium text-brand-secondary">
                  {details?.adminProfile?.designation || "Super Administrator"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Role: {details?.role || user?.role || "ADMIN"} · Account
                  Status: {details?.status || "ACTIVE"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs text-slate-600 sm:grid-cols-2">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <Mail size={15} className="shrink-0 text-brand-secondary" />
                <span className="truncate">
                  {details?.email || user?.email || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <Phone size={15} className="shrink-0 text-brand-secondary" />
                <span>{details?.phone || "No phone configured"}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <Clock size={15} className="shrink-0 text-brand-secondary" />
                <span>Last login: {formatDateTime(details?.lastLoginAt)}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                <CalendarDays
                  size={15}
                  className="shrink-0 text-brand-secondary"
                />
                <span>Created: {formatDateTime(details?.createdAt)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
          <ShieldCheck size={16} className="shrink-0 text-brand-secondary" />
          Administrator status changes, verification reviews, and moderation
          actions are recorded in Audit Logs.
        </div>
      </section>

      <AccountSettingsView />
    </div>
  );
}

