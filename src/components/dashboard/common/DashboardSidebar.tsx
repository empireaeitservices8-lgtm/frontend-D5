
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  X,
  LogOut,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";

import type { DashboardNavGroup } from "@/types/dashboard";

interface DashboardSidebarProps {
  navigation: DashboardNavGroup[];
  dashboardPath: string;
  panelName: string;
  mobileOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}

export default function DashboardSidebar({
  navigation,
  dashboardPath,
  panelName,
  mobileOpen,
  onClose,
  onLogout,
  loggingOut,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === dashboardPath) {
      return pathname === href;
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#064e3b] text-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* Brand */}

        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link
            href={dashboardPath}
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-bold text-brand-primary">
              D5
            </div>

            <div>
              <p className="text-xl font-semibold">
                D5Connect
              </p>

              <p className="text-[9px] tracking-[0.16em] text-emerald-200">
                THE TALENT HUNTER
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-emerald-100 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Panel Name */}

        <div className="px-5 py-5">
          <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-emerald-200">
              Your Workspace
            </p>

            <p className="mt-1 text-sm font-semibold">
              {panelName}
            </p>
          </div>
        </div>

        {/* Navigation */}

        <nav
          aria-label="Dashboard navigation"
          className="flex-1 space-y-7 overflow-y-auto px-3 pb-6"
        >
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-emerald-200/80">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-colors ${
                        active
                          ? "bg-white/15 text-white"
                          : "text-emerald-50/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon
                        size={19}
                        className="shrink-0"
                      />

                      <span className="flex-1">
                        {item.label}
                      </span>

                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Actions */}

        <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-emerald-100 hover:bg-white/10"
          >
            <ArrowUpRight size={19} />
            Visit Website
          </Link>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-200 hover:bg-red-500/10 disabled:opacity-60"
          >
            {loggingOut ? (
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
            ) : (
              <LogOut size={19} />
            )}

            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </aside>
    </>
  );
}
