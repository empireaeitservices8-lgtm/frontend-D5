"use client";

import {
  useEffect,
  type ReactNode,
} from "react";

import {
  useRouter,
  usePathname,
} from "next/navigation";

import {
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

import {
  dashboardRoutes,
  type UserRole,
} from "@/types/auth";

interface DashboardGuardProps {
  children: ReactNode;
  allowedRole: UserRole;
}

const roleQuery: Record<UserRole, string> = {
  JOB_SEEKER: "job-seeker",
  EMPLOYER: "employer",
  ADMIN: "admin",
};

export default function DashboardGuard({
  children,
  allowedRole,
}: DashboardGuardProps) {
  const {
    user,
    loading,
    sessionError,
    refreshUser,
  } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading || sessionError) return;

    if (!user) {
      router.replace(
        `/login?role=${roleQuery[allowedRole]}&redirect=${encodeURIComponent(pathname)}`
      );

      return;
    }

    if (user.role !== allowedRole) {
      router.replace(
        dashboardRoutes[user.role]
      );
    }
  }, [
    user,
    loading,
    sessionError,
    allowedRole,
    pathname,
    router,
  ]);

  if (sessionError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6">
        <AlertCircle className="h-10 w-10 text-red-500" />

        <h2 className="text-lg font-semibold">
          Unable to verify your session
        </h2>

        <p className="text-sm text-slate-500">
          {sessionError}
        </p>

        <button
          onClick={() => void refreshUser()}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (
    loading ||
    !user ||
    user.role !== allowedRole
  ) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
        <LoaderCircle className="h-9 w-9 animate-spin text-emerald-700" />

        <p className="text-sm text-slate-500">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}