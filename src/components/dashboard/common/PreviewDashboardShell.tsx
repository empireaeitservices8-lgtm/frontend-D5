"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import {
  Info,
  X,
} from "lucide-react";

import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";

import {
  jobSeekerNavigation,
} from "@/constants/dashboardNavigation";

import type { AuthUser } from "@/types/auth";

const PREVIEW_PATH = "/dev-preview/job-seeker";

// Fictional user for development testing only

const demoUser: AuthUser = {
  id: "demo-job-seeker-001",
  fullName: "Alex Morgan",
  email: "alex@example.com",
  role: "JOB_SEEKER",
  isVerified: false,
};

// Convert actual dashboard routes into preview routes

const previewNavigation = jobSeekerNavigation.map(
  (group) => ({
    ...group,

    items: group.items.map((item) => ({
      ...item,

      href:
        item.href === "/job-seeker" ||
        item.href.startsWith("/job-seeker/")
          ? item.href.replace(
              "/job-seeker",
              PREVIEW_PATH
            )
          : item.href,
    })),
  })
);

interface PreviewDashboardShellProps {
  children: ReactNode;
}

export default function PreviewDashboardShell({
  children,
}: PreviewDashboardShellProps) {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [showNotice, setShowNotice] =
    useState(true);

  function handleLogout() {
    setMobileOpen(false);

    // Exit the preview without calling
    // the actual authentication service.

    router.push("/");
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7]">

      {/* Dashboard Sidebar */}

      <DashboardSidebar
        navigation={previewNavigation}
        dashboardPath={PREVIEW_PATH}
        panelName="Job Seeker"
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
        loggingOut={false}
      />

      {/* Main Dashboard Area */}

      <div className="min-h-screen min-w-0 lg:ml-[270px]">

        {/* Dashboard Header */}

        <DashboardHeader
          user={demoUser}
          navigation={previewNavigation}
          dashboardPath={PREVIEW_PATH}
          onMenuClick={() => setMobileOpen(true)}
          onLogout={handleLogout}
          loggingOut={false}
        />

        {/* Page Content */}

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">

          {/* Development Preview Notice */}

          {showNotice && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">

              <Info
                size={20}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div className="flex-1">

                <p className="text-sm font-semibold text-amber-800">
                  Development Preview Mode
                </p>

                <p className="mt-1 text-xs leading-6 text-amber-700">
                  You are viewing the Job Seeker
                  Dashboard using fictional user data.
                  Authentication and backend services
                  are not connected. Changes are
                  temporary and may reset on reload.
                </p>

              </div>

              <button
                type="button"
                aria-label="Dismiss preview notice"
                onClick={() => setShowNotice(false)}
                className="rounded-lg p-1 text-amber-600 hover:bg-amber-100"
              >
                <X size={18} />
              </button>

            </div>
          )}

          {children}

        </main>

      </div>

    </div>
  );
}