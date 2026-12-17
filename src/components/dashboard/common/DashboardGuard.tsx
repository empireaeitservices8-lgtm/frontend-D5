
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

const roleQuery: Record<UserRole, string> = {
  JOB_SEEKER: "job-seeker",
  EMPLOYER: "employer",
  ADMIN: "admin",
};

export default function DashboardGuard({
  allowedRole,
  children,
}: DashboardGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(
        `/login?role=${roleQuery[allowedRole]}&redirect=${encodeURIComponent(pathname)}`
      );
      return;
    }

    if (user.role !== allowedRole) {
      router.replace(dashboardRoutes[user.role]);
    }
  }, [user, loading, allowedRole, pathname, router]);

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
