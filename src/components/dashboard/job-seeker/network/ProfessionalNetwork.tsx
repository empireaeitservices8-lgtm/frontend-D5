
"use client";

import { useEffect, useState, useCallback } from "react";

import {
  Users,
  UserPlus,
  UserCheck,
  Send,
  Search,
  Network,
  Info,
  CheckCircle2,
  AlertCircle,
  X,
  Compass,
  Inbox,
  Newspaper,
  Layers,
  Sparkles,
} from "lucide-react";

import { networkService } from "@/services/networkService";

import type {
  NetworkProfessional,
  NetworkSuggestion,
  NetworkSummary,
  NetworkTab,
} from "@/types/network";

import NetworkProfessionalCard, {
  type NetworkAction,
} from "./NetworkProfessionalCard";
import NetworkFeedSection from "./NetworkFeedSection";
import NetworkGroupsSection from "./NetworkGroupsSection";

export default function ProfessionalNetwork() {
  const [professionals, setProfessionals] = useState<NetworkProfessional[]>([]);
  const [suggestions, setSuggestions] = useState<NetworkSuggestion[]>([]);
  const [summary, setSummary] = useState<NetworkSummary>({
    totalConnections: 0,
    incomingRequests: 0,
    outgoingRequests: 0,
  });
  const [loadingNetwork, setLoadingNetwork] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadNetwork = useCallback(async () => {
    try {
      setLoadingNetwork(true);
      const [discoverRes, connectionsRes, receivedRes, sentRes, summaryRes, suggestionsRes] =
        await Promise.all([
          networkService.getProfessionals({ limit: 50 }),
          networkService.getConnections({ limit: 50 }),
          networkService.getReceivedRequests(),
          networkService.getSentRequests(),
          networkService.getSummary(),
          networkService.getSuggestions(6).catch(() => ({ data: [] as NetworkSuggestion[] })),
        ]);

      const byId = new Map<string, NetworkProfessional>();
      for (const item of discoverRes.data.items) byId.set(item.id, item);
      for (const item of connectionsRes.data.items) {
        byId.set(item.id, { ...item, connectionStatus: "CONNECTED" });
      }
      for (const req of receivedRes.data) {
        if (!req.professional) continue;
        const existing = byId.get(req.professional.id);
        byId.set(req.professional.id, {
          initials: req.professional.initials ?? "HP",
          designation: req.professional.designation ?? "Healthcare Professional",
          specialty: req.professional.specialty ?? "Healthcare",
          qualification: existing?.qualification ?? "",
          experienceYears: existing?.experienceYears ?? 0,
          location: req.professional.location ?? "",
          rating: existing?.rating ?? 0,
          reviewCount: existing?.reviewCount ?? 0,
          skills: existing?.skills ?? [],
          availability: existing?.availability ?? "OPEN_TO_WORK",
          isVerified: Boolean(req.professional.isVerified),
          avatarColor: existing?.avatarColor ?? "bg-emerald-100 text-emerald-700",
          ...existing,
          ...req.professional,
          connectionStatus: "REQUEST_RECEIVED",
          connectionId: req.id,
        });
      }
      for (const req of sentRes.data) {
        if (!req.professional) continue;
        const existing = byId.get(req.professional.id);
        byId.set(req.professional.id, {
          initials: req.professional.initials ?? "HP",
          designation: req.professional.designation ?? "Healthcare Professional",
          specialty: req.professional.specialty ?? "Healthcare",
          qualification: existing?.qualification ?? "",
          experienceYears: existing?.experienceYears ?? 0,
          location: req.professional.location ?? "",
          rating: existing?.rating ?? 0,
          reviewCount: existing?.reviewCount ?? 0,
          skills: existing?.skills ?? [],
          availability: existing?.availability ?? "OPEN_TO_WORK",
          isVerified: Boolean(req.professional.isVerified),
          avatarColor: existing?.avatarColor ?? "bg-emerald-100 text-emerald-700",
          ...existing,
          ...req.professional,
          connectionStatus: "REQUEST_SENT",
          connectionId: req.id,
        });
      }

      setProfessionals(Array.from(byId.values()));
      setSuggestions(suggestionsRes.data ?? []);
      setSummary(summaryRes.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load professional network."
      );
    } finally {
      setLoadingNetwork(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void loadNetwork(), 0);
    return () => window.clearTimeout(id);
  }, [loadNetwork]);

  const [activeTab, setActiveTab] =
    useState<NetworkTab>("FEED");
  const [requestDirection, setRequestDirection] = useState<"RECEIVED" | "SENT">("RECEIVED");
  const [initialGroupId, setInitialGroupId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab")?.toUpperCase();
      const gId = params.get("groupId") || undefined;
      if (gId) setInitialGroupId(gId);
      if (
        tabParam === "FEED" ||
        tabParam === "CONNECTIONS" ||
        tabParam === "REQUESTS" ||
        tabParam === "DISCOVER" ||
        tabParam === "GROUPS"
      ) {
        setActiveTab(tabParam);
      } else if (tabParam === "RECEIVED" || tabParam === "SENT") {
        setActiveTab("REQUESTS");
        setRequestDirection(tabParam);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [location, setLocation] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const specialties = [
    ...new Set(
      professionals.map((item) => item.specialty)
    ),
  ].sort();

  const locations = [
    ...new Set(
      professionals.map((item) => item.location)
    ),
  ].sort();

  const tabs = [
    {
      id: "FEED" as const,
      label: "Feed",
      icon: Newspaper,
      count: undefined,
    },
    {
      id: "CONNECTIONS" as const,
      label: "My Connections",
      icon: Users,
      count: summary.totalConnections,
    },
    {
      id: "REQUESTS" as const,
      label: "Connection Requests",
      icon: Inbox,
      count: summary.incomingRequests + summary.outgoingRequests,
    },
    {
      id: "DISCOVER" as const,
      label: "Discover Professionals",
      icon: Compass,
      count: professionals.filter(
        (item) => item.connectionStatus === "NONE"
      ).length,
    },
    {
      id: "GROUPS" as const,
      label: "Groups",
      icon: Layers,
      count: undefined,
    },
  ];

  const filteredProfessionals =
    professionals.filter((professional) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        [
          professional.fullName,
          professional.designation,
          professional.specialty,
          professional.location,
          ...professional.skills,
        ].some((value) =>
          value.toLowerCase().includes(query)
        );

      const matchesSpecialty =
        !specialty ||
        professional.specialty === specialty;

      const matchesLocation =
        !location ||
        professional.location === location;

      const matchesVerification =
        !verifiedOnly || professional.isVerified;

      const matchesTab =
        (activeTab === "DISCOVER" &&
          professional.connectionStatus === "NONE") ||
        (activeTab === "CONNECTIONS" &&
          professional.connectionStatus === "CONNECTED") ||
        (activeTab === "REQUESTS" &&
          requestDirection === "RECEIVED" &&
          professional.connectionStatus === "REQUEST_RECEIVED") ||
        (activeTab === "REQUESTS" &&
          requestDirection === "SENT" &&
          professional.connectionStatus === "REQUEST_SENT") ||
        (activeTab === "RECEIVED" &&
          professional.connectionStatus === "REQUEST_RECEIVED") ||
        (activeTab === "SENT" &&
          professional.connectionStatus === "REQUEST_SENT");

      return (
        matchesSearch &&
        matchesSpecialty &&
        matchesLocation &&
        matchesVerification &&
        matchesTab
      );
    });

  function clearFilters() {
    setSearch("");
    setSpecialty("");
    setLocation("");
    setVerifiedOnly(false);
  }

  async function handleAction(
    professional: NetworkProfessional,
    action: NetworkAction
  ) {
    setError("");
    setMessage("");

    try {
      if (action === "CONNECT") {
        await networkService.sendRequest({
          professionalId: professional.id,
        });

        await loadNetwork();
        setMessage(
          `Connection request sent to ${professional.fullName}.`
        );

        return;
      }

      const connectionId = professional.connectionId;

      if (!connectionId) {
        throw new Error("Connection record not found.");
      }

      switch (action) {
        case "ACCEPT":
          await networkService.respondToRequest(connectionId, {
            status: "ACCEPTED",
          });

          await loadNetwork();
          setMessage(
            `You are now connected with ${professional.fullName}.`
          );

          break;

        case "DECLINE":
          await networkService.respondToRequest(connectionId, {
            status: "DECLINED",
          });

          await loadNetwork();
          setMessage("Connection request declined.");

          break;

        case "CANCEL":
          await networkService.cancelRequest(connectionId);

          await loadNetwork();
          setMessage("Connection request cancelled.");

          break;

        case "REMOVE":
          if (
            !window.confirm(
              `Remove ${professional.fullName} from your connections?`
            )
          ) {
            return;
          }

          await networkService.removeConnection(connectionId);

          await loadNetwork();
          setMessage("Connection removed successfully.");

          break;
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete this action."
      );
    }
  }

  const stats = [
    {
      label: "My Connections",
      value: summary.totalConnections,
      icon: Users,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Received Requests",
      value: summary.incomingRequests,
      icon: UserPlus,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Sent Requests",
      value: summary.outgoingRequests,
      icon: Send,
      color: "bg-amber-50 text-amber-700",
    },
  ];

  const emptyStates: Record<
    NetworkTab,
    { title: string; description: string }
  > = {
    FEED: {
      title: "No posts yet",
      description:
        "Posts from your connections and verified peers will appear here.",
    },
    GROUPS: {
      title: "No specialty groups found",
      description:
        "Browse available healthcare specialty groups to collaborate with peers.",
    },
    DISCOVER: {
      title: "No professionals found",
      description:
        "Try changing your filters to discover more healthcare professionals.",
    },
    CONNECTIONS: {
      title: "No connections yet",
      description:
        "Connect with healthcare professionals to build your professional network.",
    },
    REQUESTS: {
      title:
        requestDirection === "RECEIVED"
          ? "No received requests"
          : "No pending sent requests",
      description:
        requestDirection === "RECEIVED"
          ? "New connection requests from other professionals will appear here."
          : "Discover professionals and send connection requests to grow your network.",
    },
    RECEIVED: {
      title: "No received requests",
      description:
        "New connection requests from other professionals will appear here.",
    },
    SENT: {
      title: "No pending sent requests",
      description:
        "Discover professionals and send connection requests to grow your network.",
    },
  };

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          My Network
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Connect, collaborate and grow with healthcare professionals.
        </p>
      </div>

      {/* Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-7 text-white sm:p-9">

        <Network
          size={250}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-12 -right-6 text-white/10"
        />

        <div className="relative max-w-2xl">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <Users size={26} />
          </div>

          <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">
            Build meaningful professional connections
          </h2>

          <p className="mt-3 text-sm leading-7 text-emerald-100">
            Discover healthcare professionals, expand your
            professional community and create opportunities
            for collaboration and career growth.
          </p>

        </div>
      </section>

      {/* Network Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

        <Info
          size={20}
          className="mt-0.5 shrink-0 text-emerald-700"
        />

        <p className="text-xs leading-6 text-emerald-800">
          {loadingNetwork
            ? "Loading verified healthcare professionals..."
            : "Connect with verified healthcare professionals who have enabled directory visibility, and start conversations once connected."}
        </p>

      </div>

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={20} />

          <span className="flex-1">{message}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />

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

      {/* Network Statistics */}

      <section className="grid gap-4 sm:grid-cols-3">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >

              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={24} />
              </div>

              <div>

                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>

                <p className="mt-2 text-2xl font-semibold text-brand-dark">
                  {stat.value}
                </p>

              </div>

            </div>
          );
        })}

      </section>

      {/* Network Tabs */}

      <section className="rounded-2xl border border-slate-200 bg-white">

        <div className="flex gap-2 overflow-x-auto border-b border-slate-100 p-3">

          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  clearFilters();
                }}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "bg-emerald-50 text-brand-primary"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >

                <Icon size={17} />

                {tab.label}

                {typeof tab.count === "number" && (
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px]">
                    {tab.count}
                  </span>
                )}

              </button>
            );
          })}

        </div>

        {/* Sub-toggle inside Connection Requests */}
        {activeTab === "REQUESTS" && (
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3 bg-slate-50/50">
            <button
              type="button"
              onClick={() => setRequestDirection("RECEIVED")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                requestDirection === "RECEIVED"
                  ? "bg-white text-brand-primary shadow-sm"
                  : "text-slate-600 hover:text-brand-dark"
              }`}
            >
              Incoming ({summary.incomingRequests})
            </button>
            <button
              type="button"
              onClick={() => setRequestDirection("SENT")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                requestDirection === "SENT"
                  ? "bg-white text-brand-primary shadow-sm"
                  : "text-slate-600 hover:text-brand-dark"
              }`}
            >
              Outgoing ({summary.outgoingRequests})
            </button>
          </div>
        )}

        {/* Search and Filters (for Connection / Discover views) */}
        {(activeTab === "DISCOVER" || activeTab === "CONNECTIONS" || activeTab === "REQUESTS") && (
        <div className="space-y-4 p-5">

          <div className="grid gap-3 lg:grid-cols-[1fr_220px_220px]">

            <div className="relative">

              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                aria-label="Search professionals"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search name, designation or skills..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
              />

            </div>

            <select
              aria-label="Filter by specialty"
              value={specialty}
              onChange={(event) =>
                setSpecialty(event.target.value)
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none"
            >
              <option value="">All Specialties</option>

              {specialties.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by location"
              value={location}
              onChange={(event) =>
                setLocation(event.target.value)
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none"
            >
              <option value="">All Locations</option>

              {locations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">

            <label className="flex items-center gap-2 text-xs text-slate-600">

              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(event) =>
                  setVerifiedOnly(event.target.checked)
                }
                className="h-4 w-4 accent-emerald-700"
              />

              Verified professionals only

            </label>

            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-brand-secondary hover:underline"
            >
              Clear Filters
            </button>

          </div>

        </div>
        )}

      </section>

      {/* Active View Content */}
      {activeTab === "FEED" ? (
        <NetworkFeedSection />
      ) : activeTab === "GROUPS" ? (
        <NetworkGroupsSection initialGroupId={initialGroupId} />
      ) : (
      <>
      {/* Suggested Connections (shown inside Discover tab when real matches exist) */}
      {activeTab === "DISCOVER" && suggestions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold text-brand-dark">
              <Sparkles size={17} className="text-emerald-600" />
              Suggested Connections for You
            </h2>
            <span className="text-xs text-slate-400">
              Based on specialty, qualifications, location & shared peers
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {suggestions.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-3"
              >
                <div>
                  <p className="text-sm font-semibold text-brand-dark">{item.fullName}</p>
                  <p className="text-xs text-slate-600">
                    {item.designation} · {item.specialty}
                  </p>
                  {item.location && (
                    <p className="text-[11px] text-slate-500">{item.location}</p>
                  )}
                  {item.suggestionReasons.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.suggestionReasons.map((reason) => (
                        <span
                          key={reason}
                          className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleAction(item, "CONNECT")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                >
                  <UserPlus size={14} />
                  Connect
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Professional Results */}

      <section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-xl font-semibold text-brand-dark">
            {tabs.find((tab) => tab.id === activeTab)?.label}
          </h2>

          <p className="text-xs text-slate-500">
            {filteredProfessionals.length} professionals found
          </p>

        </div>

        {filteredProfessionals.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {filteredProfessionals.map((professional) => (
              <NetworkProfessionalCard
                key={professional.id}
                professional={professional}
                onAction={handleAction}
              />
            ))}

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">
              <Users size={36} strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-brand-dark">
              {emptyStates[activeTab].title}
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              {emptyStates[activeTab].description}
            </p>

            {activeTab === "DISCOVER" ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveTab("DISCOVER");
                  clearFilters();
                }}
                className="mt-6 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
              >
                Explore Professionals
              </button>
            )}

          </div>
        )}

      </section>
      </>
      )}

      {/* Networking Guidelines */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
            <UserCheck size={23} />
          </div>

          <h2 className="font-semibold text-brand-dark">
            Professional Networking Tips
          </h2>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">

          {[
            "Keep your professional profile updated.",
            "Connect with professionals in relevant specialties.",
            "Maintain respectful and professional communication.",
            "Share knowledge and career development opportunities.",
          ].map((tip) => (
            <div
              key={tip}
              className="flex items-start gap-3 text-sm leading-6 text-slate-600"
            >

              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-brand-secondary"
              />

              {tip}

            </div>
          ))}

        </div>

      </section>

    </div>
  );
}
