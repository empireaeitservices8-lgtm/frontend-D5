
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Mail,
  MailOpen,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  SearchX,
  Info,
  X,
  ArrowRight,
  Inbox,
} from "lucide-react";

import Link from "next/link";

import {
  invitationService,
} from "@/services/invitationService";

import type {
  JobInvitation,
  InvitationStatus,
  InvitationResponsePayload,
} from "@/types/invitation";

import {
  invitationStatusConfig,
  getInvitationStatus,
} from "@/types/invitation";

import InvitationCard from "./InvitationCard";
import InvitationDetails from "./InvitationDetails";

type StatusFilter = "ALL" | InvitationStatus;

export default function JobInvitations({
  preview = false,
}: {
  preview?: boolean;
}) {
  const [invitations, setInvitations] =
    useState<JobInvitation[]>([]);

  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(0);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [unreadOnly, setUnreadOnly] =
    useState(false);

  const [sort, setSort] = useState("LATEST");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadInvitations() {
    try {
      setLoading(true);
      setError("");
      const result = await invitationService.getInvitations({
        limit: 50,
      });
      setInvitations(result.data.invitations);
      setNow(Date.now());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load invitations."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadInvitations(), 0);

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => {
      window.clearTimeout(id);
      window.clearInterval(interval);
    };
  }, []);

  // Calculate expired invitations.

  const currentInvitations = useMemo(() => {
    return invitations.map((invitation) => ({
      ...invitation,
      status: getInvitationStatus(invitation, now),
    }));
  }, [invitations, now]);

  const selectedInvitation =
    currentInvitations.find(
      (invitation) => invitation.id === selectedId
    );

  const unreadCount = currentInvitations.filter(
    (invitation) => !invitation.isRead
  ).length;

  const stats = [
    {
      label: "Total Invitations",
      value: currentInvitations.length,
      icon: Mail,
      color: "bg-blue-50 text-blue-700",
      filter: "ALL",
    },
    {
      label: "Pending Response",
      value: currentInvitations.filter(
        (item) => item.status === "PENDING"
      ).length,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
      filter: "PENDING",
    },
    {
      label: "Accepted",
      value: currentInvitations.filter(
        (item) => item.status === "ACCEPTED"
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700",
      filter: "ACCEPTED",
    },
    {
      label: "Declined",
      value: currentInvitations.filter(
        (item) => item.status === "DECLINED"
      ).length,
      icon: XCircle,
      color: "bg-red-50 text-red-700",
      filter: "DECLINED",
    },
  ] as const;

  // Search and filter invitations.

  const filteredInvitations = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return currentInvitations
      .filter((invitation) => {
        const matchesSearch =
          !keyword ||
          [
            invitation.jobTitle,
            invitation.employerName,
            invitation.specialty,
            invitation.location,
          ].some((value) =>
            value.toLowerCase().includes(keyword)
          );

        const matchesStatus =
          statusFilter === "ALL" ||
          invitation.status === statusFilter;

        const matchesUnread =
          !unreadOnly || !invitation.isRead;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesUnread
        );
      })
      .sort((a, b) => {
        if (sort === "OLDEST") {
          return (
            new Date(a.receivedAt).getTime() -
            new Date(b.receivedAt).getTime()
          );
        }

        if (sort === "EXPIRING") {
          return (
            new Date(a.expiresAt).getTime() -
            new Date(b.expiresAt).getTime()
          );
        }

        return (
          new Date(b.receivedAt).getTime() -
          new Date(a.receivedAt).getTime()
        );
      });
  }, [
    currentInvitations,
    search,
    statusFilter,
    unreadOnly,
    sort,
  ]);

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setUnreadOnly(false);
    setSort("LATEST");
  }

  async function handleView(invitation: JobInvitation) {
    setSelectedId(invitation.id);

    if (!invitation.isRead) {
      setInvitations((previous) =>
        previous.map((item) =>
          item.id === invitation.id
            ? { ...item, isRead: true }
            : item
        )
      );
      try {
        await invitationService.markAsRead(invitation.id);
      } catch {
        // non-blocking read sync
      }
    }
  }

  async function markAllAsRead() {
    try {
      await invitationService.markAllAsRead();
      setInvitations((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setMessage("All invitations marked as read.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark invitations as read."
      );
    }
  }

  async function handleRespond(
    invitationId: string,
    payload: InvitationResponsePayload
  ) {
    const res = await invitationService.respondToInvitation(
      invitationId,
      payload
    );

    setInvitations((previous) =>
      previous.map((item) =>
        item.id === invitationId ? res.data : item
      )
    );

    setMessage(
      payload.status === "ACCEPTED"
        ? "Invitation accepted successfully."
        : "Invitation declined successfully."
    );

    setSelectedId(null);
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />

        <div className="h-48 animate-pulse rounded-3xl bg-slate-200" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Job Invitations
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Discover recruitment opportunities sent
            directly to you by employers.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <MailOpen size={18} />
          Mark All as Read
        </button>

      </div>

      {/* Invitation Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-7 text-white sm:p-9">

        <Mail
          size={220}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-12 -right-6 text-white/10"
        />

        <div className="relative max-w-xl">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <Mail size={25} />
          </div>

          <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">
            Opportunities come to you.
          </h2>

          <p className="mt-3 text-sm leading-7 text-emerald-100">
            Connect with healthcare employers who are
            interested in your professional experience
            and qualifications.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
            {unreadCount} unread invitations
          </div>

        </div>
      </section>

      {/* Notice & Errors */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <XCircle size={20} />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-500">

        <Info
          size={19}
          className="mt-0.5 shrink-0 text-brand-secondary"
        />

        Direct recruitment invitations sent to you by verified healthcare
        employers appear here.

      </div>

      {/* Notification */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={20} />

          <span className="flex-1">{message}</span>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.label}
              type="button"
              aria-pressed={statusFilter === stat.filter}
              onClick={() => {
                setStatusFilter(stat.filter);
                setUnreadOnly(false);
                setSearch("");
              }}
              className={`rounded-2xl border bg-white p-5 text-left transition-all hover:border-emerald-300 ${
                statusFilter === stat.filter
                  ? "border-emerald-300"
                  : "border-slate-200"
              }`}
            >

              <div className="flex items-center justify-between">

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={23} />
                </div>

                <ArrowRight
                  size={17}
                  className="text-slate-300"
                />

              </div>

              <p className="mt-5 text-3xl font-semibold text-brand-dark">
                {stat.value}
              </p>

              <p className="mt-2 text-xs font-medium text-slate-500">
                {stat.label}
              </p>

            </button>
          );
        })}

      </section>

      {/* Filters */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-xl font-semibold text-brand-dark">
            Your Invitations
          </h2>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-brand-secondary hover:underline"
          >
            Reset Filters
          </button>

        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_190px_180px]">

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">

            <Search
              size={19}
              className="shrink-0 text-slate-400"
            />

            <input
              aria-label="Search invitations"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search job title or employer..."
              className="w-full py-3 text-sm outline-none"
            />

          </div>

          <select
            aria-label="Invitation status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as StatusFilter
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600"
          >
            <option value="ALL">All Statuses</option>

            {Object.entries(
              invitationStatusConfig
            ).map(([value, config]) => (
              <option key={value} value={value}>
                {config.label}
              </option>
            ))}

          </select>

          <select
            aria-label="Sort invitations"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600"
          >
            <option value="LATEST">
              Latest First
            </option>

            <option value="OLDEST">
              Oldest First
            </option>

            <option value="EXPIRING">
              Earliest Deadline
            </option>
          </select>

        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">

            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) =>
                setUnreadOnly(e.target.checked)
              }
              className="h-4 w-4 accent-emerald-700"
            />

            Unread Invitations Only

          </label>

          <p className="text-xs text-slate-500">
            {filteredInvitations.length} invitations found
          </p>

        </div>

      </section>

      {/* Invitation Results */}

      {filteredInvitations.length > 0 ? (
        <section className="space-y-4">

          {filteredInvitations.map((invitation) => (
            <InvitationCard
              key={invitation.id}
              invitation={invitation}
              onView={handleView}
            />
          ))}

        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">

            {invitations.length === 0 ? (
              <Inbox size={36} strokeWidth={1.5} />
            ) : (
              <SearchX size={36} strokeWidth={1.5} />
            )}

          </div>

          <h3 className="mt-6 text-xl font-semibold text-brand-dark">
            {invitations.length === 0
              ? "No invitations yet"
              : "No matching invitations"}
          </h3>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
            {invitations.length === 0
              ? "Keep your professional profile updated so employers can discover your qualifications."
              : "Try changing your search or clearing the selected filters."}
          </p>

          {invitations.length === 0 ? (
            <Link
              href={
                preview
                  ? "/dev-preview/job-seeker/profile"
                  : "/job-seeker/profile"
              }
              className="mt-6 inline-flex rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
            >
              Update My Profile
            </Link>
          ) : (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
            >
              Clear Filters
            </button>
          )}

        </section>
      )}

      {/* Details Modal */}

      {selectedInvitation && (
        <InvitationDetails
          key={selectedInvitation.id}
          invitation={selectedInvitation}
          onClose={() => setSelectedId(null)}
          onRespond={handleRespond}
        />
      )}

    </div>
  );
}
