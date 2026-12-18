
"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";

import { useAuth } from "@/contexts/AuthContext";
import { disconnectRealtimeSocket } from "@/lib/socket";
import type { DashboardNavGroup } from "@/types/dashboard";

interface DashboardShellProps {
  children: ReactNode;
  navigation: DashboardNavGroup[];
  dashboardPath: string;
  panelName: string;
}

export default function DashboardShell({
  children,
  navigation,
  dashboardPath,
  panelName,
}: DashboardShellProps) {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      disconnectRealtimeSocket();
      await logout();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#f6f8f7]">
      <DashboardSidebar
        navigation={navigation}
        dashboardPath={dashboardPath}
        panelName={panelName}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
        loggingOut={loggingOut}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div
        className={`min-w-0 transition-all duration-200 ${
          sidebarCollapsed ? "lg:ml-[82px]" : "lg:ml-[270px]"
        }`}
      >
        <DashboardHeader
          user={user}
          navigation={navigation}
          dashboardPath={dashboardPath}
          onMenuClick={() => setMobileOpen(true)}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}

              <button
                type="button"
                onClick={() => setError("")}
                className="font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
