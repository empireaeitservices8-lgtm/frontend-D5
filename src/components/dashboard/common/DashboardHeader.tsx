
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Menu,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";

import type { AuthUser } from "@/types/auth";
import type { DashboardNavGroup } from "@/types/dashboard";

interface DashboardHeaderProps {
  user: AuthUser;
  navigation: DashboardNavGroup[];
  dashboardPath: string;
  onMenuClick: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}

export default function DashboardHeader({
  user,
  navigation,
  dashboardPath,
  onMenuClick,
  onLogout,
  loggingOut,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);

  const currentPage = navigation
    .flatMap((group) => group.items)
    .filter(
      (item) =>
        pathname === item.href ||
        pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div className="min-w-0">
          <p className="text-xs text-slate-400">
            Your Workspace
          </p>

          <h1 className="truncate text-lg font-semibold text-brand-dark">
            {currentPage?.label || "Dashboard"}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <Link
          href="/"
          className="hidden items-center gap-2 text-xs font-medium text-slate-500 hover:text-brand-primary md:flex"
        >
          Visit Website
          <ExternalLink size={14} />
        </Link>

        <Link
          href={`${dashboardPath}/notifications`}
          aria-label="Notifications"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-emerald-50"
        >
          <Bell size={20} />
        </Link>

        <div className="relative border-l border-slate-200 pl-3 sm:pl-5">
          <button
            type="button"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-brand-primary">
              {initials || "U"}
            </div>

            <div className="hidden max-w-36 text-left sm:block">
              <p className="truncate text-sm font-semibold text-brand-dark">
                {user.fullName}
              </p>

              <p className="text-xs text-slate-500">
                {user.role.replaceAll("_", " ")}
              </p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-slate-400 sm:block"
            />
          </button>

          {profileOpen && (
            <>
              <button
                type="button"
                aria-label="Close profile menu"
                onClick={() => setProfileOpen(false)}
                className="fixed inset-0 z-10 cursor-default"
              />

              <div className="absolute right-0 top-14 z-20 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 p-4">
                  <p className="truncate text-sm font-semibold text-brand-dark">
                    {user.fullName}
                  </p>

                  <p className="mt-1 truncate text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>

                <div className="space-y-1 p-2">
                  <Link
                    href={`${dashboardPath}/profile`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-emerald-50"
                  >
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  <Link
                    href={`${dashboardPath}/settings`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-emerald-50"
                  >
                    <Settings size={17} />
                    Settings
                  </Link>

                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <LogOut size={17} />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
