"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Check,
  Loader2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import {
  notificationService,
  type NotificationItem,
} from "@/services/notificationService";
import { getOrCreateRealtimeSocket } from "@/lib/socket";

export default function NotificationsView() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError("");
      const data = await notificationService.listNotifications({
        unreadOnly,
        limit: 40,
      });
      setItems(data.items);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load notifications"
      );
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await notificationService.listNotifications({
          unreadOnly,
          limit: 40,
        });
        if (active) {
          setItems(data.items);
          setUnreadCount(data.unreadCount);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load notifications"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    const socket = getOrCreateRealtimeSocket();
    const onNewNotification = (item: NotificationItem) => {
      if (!active || !item?.id) return;
      setItems((prev) => {
        if (prev.some((existing) => existing.id === item.id)) return prev;
        return [item, ...prev];
      });
    };
    const onUnreadCount = (payload: { unreadCount?: number }) => {
      if (active && typeof payload?.unreadCount === "number") {
        setUnreadCount(payload.unreadCount);
      }
    };
    socket.on("notification:new", onNewNotification);
    socket.on("notification:unread_count", onUnreadCount);

    return () => {
      active = false;
      socket.off("notification:new", onNewNotification);
      socket.off("notification:unread_count", onUnreadCount);
    };
  }, [unreadOnly]);

  async function handleMarkRead(id: string) {
    setBusyId(id);
    try {
      await notificationService.markAsRead(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAllRead() {
    setBusyId("ALL");
    try {
      await notificationService.markAllAsRead();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay updated on applications, interviews, messages, and verifications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setUnreadOnly((prev) => !prev)}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              unreadOnly
                ? "border-brand-primary bg-emerald-50 text-brand-primary"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {unreadOnly ? `Unread (${unreadCount})` : "All Notifications"}
          </button>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={busyId === "ALL"}
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
            >
              {busyId === "ALL" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <CheckCheck size={16} />
              )}
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <Bell size={40} className="mx-auto text-slate-300" />
          <h2 className="mt-4 text-lg font-semibold text-brand-dark">
            {unreadOnly ? "No unread notifications" : "No notifications yet"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Activity updates across your workspace will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex flex-wrap items-start justify-between gap-4 p-5 ${
                !item.isRead ? "bg-emerald-50/40" : ""
              }`}
            >
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    item.isRead
                      ? "bg-slate-100 text-slate-500"
                      : "bg-emerald-100 text-brand-primary"
                  }`}
                >
                  <Bell size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-brand-dark">
                      {item.title}
                    </h3>
                    {!item.isRead && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {item.link && (
                  <Link
                    href={item.link}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open
                    <ExternalLink size={13} />
                  </Link>
                )}

                {!item.isRead && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleMarkRead(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-brand-secondary hover:bg-emerald-50"
                  >
                    <Check size={14} />
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

