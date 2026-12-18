
"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LoaderCircle, ShieldCheck } from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import {
  dashboardRoutes,
  type UserRole,
} from "@/types/auth";

interface DashboardGuardProps {
  allowedRole: UserRole;
  children: ReactNode;
}

const roleQuery: Record<Exclude<UserRole, "ADMIN">, string> = {
  JOB_SEEKER: "job-seeker",
  EMPLOYER: "employer",
};

function getLoginUrl(allowedRole: UserRole, pathname: string): string {
  const safeRedirect = encodeURIComponent(pathname || "/");
  if (allowedRole === "ADMIN") {
    return `/admin/login?redirect=${safeRedirect}`;
  }
  return `/login?role=${roleQuery[allowedRole]}&redirect=${safeRedirect}`;
}

export default function DashboardGuard({
  allowedRole,
  children,
}: DashboardGuardProps) {
  const { user, loading, sessionError, refreshUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading || sessionError) return;

    if (!user) {
      router.replace(getLoginUrl(allowedRole, pathname));
      return;
    }

    if (user.role !== allowedRole) {
      router.replace(dashboardRoutes[user.role]);
    }
  }, [user, loading, sessionError, allowedRole, pathname, router]);

  if (sessionError && !loading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-brand-dark">
            Unable to verify your session
          </h2>
          <p className="mt-2 text-sm text-slate-600">{sessionError}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void refreshUser()}
              className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() =>
                router.replace(getLoginUrl(allowedRole, pathname))
              }
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Sign In Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !user || user.role !== allowedRole) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f9f6]">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-brand-primary">
          <ShieldCheck size={32} />
        </div>

        <LoaderCircle
          size={25}
          className="mt-6 animate-spin text-brand-secondary"
        />

        <h2 className="mt-4 font-semibold text-brand-dark">
          Verifying your session
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Please wait...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
