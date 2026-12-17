
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  X,
  LogOut,
  ArrowUpRight,
  LoaderCircle,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import BrandLogo from "@/components/common/BrandLogo";
import type { DashboardNavGroup } from "@/types/dashboard";

interface DashboardSidebarProps {
  navigation: DashboardNavGroup[];
  dashboardPath: string;
  panelName: string;
  mobileOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  loggingOut: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function DashboardSidebar({
  navigation,
  dashboardPath,
  panelName,
  mobileOpen,
  onClose,
  onLogout,
  loggingOut,
  collapsed = false,
  onToggleCollapse,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, onClose]);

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
        aria-label={`${panelName} sidebar`}
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#064e3b] text-white transition-all duration-200 lg:translate-x-0 ${
          collapsed ? "w-[270px] lg:w-[82px]" : "w-[270px]"
        } ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* Brand */}

        <div
          className={`flex h-20 shrink-0 items-center border-b border-white/10 ${
            collapsed ? "justify-between px-5 lg:justify-center lg:px-2" : "justify-between px-5"
          }`}
        >
          <Link
            href={dashboardPath}
            onClick={onClose}
            className="flex items-center"
            title={panelName}
          >
            {collapsed ? (
              <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-extrabold text-brand-primary shadow-sm lg:inline-flex">
                D5
              </span>
            ) : null}
            <BrandLogo
              size="sm"
              variant="dark"
              priority
              className={collapsed ? "lg:hidden" : ""}
            />
          </Link>

          <div className="flex items-center gap-1">
            {onToggleCollapse && !collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="hidden rounded-lg p-1.5 text-emerald-100/80 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
              >
                <PanelLeftClose size={18} />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/10 lg:hidden"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Panel Name */}

        <div className={collapsed ? "px-3 py-4" : "px-5 py-4"}>
          {collapsed && onToggleCollapse ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="hidden w-full items-center justify-center rounded-xl border border-white/10 bg-white/10 py-2.5 text-emerald-100 transition-colors hover:bg-white/15 lg:flex"
            >
              <PanelLeftOpen size={18} />
            </button>
          ) : null}
          <div
            className={`rounded-xl border border-white/10 bg-white/10 px-4 py-3 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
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
          className="flex-1 space-y-6 overflow-y-auto px-3 pb-6"
        >
          {navigation.map((group) => (
            <div key={group.title}>
              <p
                className={`mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-emerald-200/80 ${
                  collapsed ? "lg:hidden" : ""
                }`}
              >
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
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                        collapsed ? "lg:justify-center lg:px-0" : ""
                      } ${
                        active
                          ? "bg-white/15 text-white shadow-xs"
                          : "text-emerald-50/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon
                        size={20}
                        className="shrink-0"
                      />

                      <span className={`flex-1 truncate ${collapsed ? "lg:hidden" : ""}`}>
                        {item.label}
                      </span>

                      {active && !collapsed && (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Actions */}

        <div className="shrink-0 space-y-1.5 border-t border-white/10 p-3">
          <Link
            href="/"
            title={collapsed ? "Visit Website" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-emerald-100 transition-colors hover:bg-white/10 ${
              collapsed ? "lg:justify-center lg:px-0" : ""
            }`}
          >
            <ArrowUpRight size={19} className="shrink-0" />
            <span className={collapsed ? "lg:hidden" : ""}>Visit Website</span>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            title={collapsed ? "Sign Out" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-red-200 transition-colors hover:bg-red-500/10 disabled:opacity-60 ${
              collapsed ? "lg:justify-center lg:px-0" : ""
            }`}
          >
            {loggingOut ? (
              <LoaderCircle
                size={19}
                className="shrink-0 animate-spin"
              />
            ) : (
              <LogOut size={19} className="shrink-0" />
            )}

            <span className={collapsed ? "lg:hidden" : ""}>
              {loggingOut ? "Signing out..." : "Sign Out"}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
