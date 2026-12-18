
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Menu,
  Bell,
  ChevronDown,
  ChevronRight,
  UserRound,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";

import { notificationService } from "@/services/notificationService";
import { getOrCreateRealtimeSocket } from "@/lib/socket";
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
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user.id.startsWith("demo-")) return;
    let active = true;
    notificationService
      .getUnreadCount()
      .then((count) => {
        if (active) setUnreadCount(count);
      })
      .catch(() => {});

    const socket = getOrCreateRealtimeSocket();
    const onUnreadCount = (payload: { unreadCount?: number }) => {
      if (active && typeof payload?.unreadCount === "number") {
        setUnreadCount(payload.unreadCount);
      }
    };
    socket.on("notification:unread_count", onUnreadCount);

    return () => {
      active = false;
      socket.off("notification:unread_count", onUnreadCount);
    };
  }, [user.id, pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [profileOpen]);

  const matchedItem = navigation
    .flatMap((group) =>
      group.items.map((item) => ({ ...item, groupTitle: group.title }))
    )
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
          <p className="flex items-center gap-1 truncate text-xs text-slate-500">
            <span>{matchedItem?.groupTitle || "Workspace"}</span>
            <ChevronRight size={12} className="shrink-0 text-slate-400" />
            <span className="truncate font-medium text-brand-secondary">
              {matchedItem?.label || "Dashboard"}
            </span>
          </p>

          <h1 className="truncate text-lg font-semibold text-brand-dark">
            {matchedItem?.label || "Dashboard"}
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
          aria-label={
            unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-emerald-50"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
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

              <div
                role="menu"
                aria-label="Account menu"
                className="absolute right-0 top-14 z-50 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
              >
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
                    role="menuitem"
                    href={`${dashboardPath}/profile`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-emerald-50"
                  >
                    <UserRound size={17} className="shrink-0" />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    role="menuitem"
                    href={`${dashboardPath}/settings`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-emerald-50"
                  >
                    <Settings size={17} className="shrink-0" />
                    <span>Settings</span>
                  </Link>

                  <button
                    role="menuitem"
                    type="button"
                    disabled={loggingOut}
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <LogOut size={17} className="shrink-0" />
                    <span>Sign Out</span>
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
