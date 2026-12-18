"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Loader2,
  Search,
  Users,
  MessageSquare,
} from "lucide-react";

import { networkService } from "@/services/networkService";
import type { NetworkGroupDetailsDto, NetworkGroupDto } from "@/types/network";
import NetworkFeedSection from "./NetworkFeedSection";

interface Props {
  initialGroupId?: string;
}

export default function NetworkGroupsSection({ initialGroupId }: Props) {
  const [groups, setGroups] = useState<NetworkGroupDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<NetworkGroupDetailsDto | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState("");

  const loadGroups = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await networkService.getGroups({ search: search || undefined });
      setGroups(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load specialty groups.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  const openGroup = useCallback(async (groupId: string) => {
    try {
      setLoadingDetails(true);
      setError("");
      const res = await networkService.getGroupDetails(groupId);
      setSelectedGroup(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load group details.");
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void loadGroups(), 0);
    return () => window.clearTimeout(id);
  }, [loadGroups]);

  useEffect(() => {
    if (initialGroupId) {
      const id = window.setTimeout(() => void openGroup(initialGroupId), 0);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [initialGroupId, openGroup]);

  async function handleJoin(groupId: string) {
    try {
      setError("");
      await networkService.joinGroup(groupId);
      await loadGroups();
      if (selectedGroup?.id === groupId) {
        await openGroup(groupId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to join group.");
    }
  }

  async function handleLeave(groupId: string) {
    try {
      setError("");
      await networkService.leaveGroup(groupId);
      await loadGroups();
      if (selectedGroup?.id === groupId) {
        await openGroup(groupId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to leave group.");
    }
  }

  if (loadingDetails) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
        <Loader2 size={18} className="mr-2 animate-spin text-brand-secondary" />
        Loading specialty group...
      </div>
    );
  }

  if (selectedGroup) {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() => setSelectedGroup(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-secondary hover:underline"
              >
                <ArrowLeft size={14} />
                All Specialty Groups
              </button>
              <h2 className="mt-2 text-xl font-semibold text-brand-dark">
                {selectedGroup.name}
              </h2>
              <p className="mt-1 text-xs font-medium text-emerald-700">
                Specialty: {selectedGroup.specialty} · {selectedGroup.memberCount} members ·{" "}
                {selectedGroup.postCount} posts
              </p>
              {selectedGroup.description && (
                <p className="mt-2 text-sm text-slate-600">{selectedGroup.description}</p>
              )}
            </div>

            {selectedGroup.isJoined ? (
              <button
                type="button"
                onClick={() => void handleLeave(selectedGroup.id)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Leave Group
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleJoin(selectedGroup.id)}
                className="rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-secondary"
              >
                Join Group
              </button>
            )}
          </div>

          {/* Group Members Preview */}
          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Group Members ({selectedGroup.members.length})
            </h3>
            {selectedGroup.members.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">No members joined yet.</p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedGroup.members.map((m) => (
                  <Link
                    key={m.id}
                    href={`/professionals/${m.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-emerald-300"
                  >
                    <span className="font-medium">{m.fullName}</span>
                    {m.isVerified && <BadgeCheck size={13} className="text-emerald-600" />}
                    <span className="text-slate-400">· {m.designation}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <NetworkFeedSection
          groupId={selectedGroup.id}
          groupName={selectedGroup.name}
          canPostInGroup={selectedGroup.isJoined}
          onJoinRequired={() => void handleJoin(selectedGroup.id)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-brand-dark">
            Healthcare Specialty Groups
          </h2>
          <p className="text-xs text-slate-500">
            Browse specialty communities managed by D5 Connect moderators, join discussions, and connect with peers.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search specialty groups..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-12 text-sm text-slate-500">
          <Loader2 size={18} className="mr-2 animate-spin text-brand-secondary" />
          Loading groups...
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No specialty groups match your search.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div
              key={group.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div>
                <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  {group.specialty}
                </span>
                <h3 className="mt-2.5 text-base font-semibold text-brand-dark">
                  {group.name}
                </h3>
                {group.description && (
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 line-clamp-3">
                    {group.description}
                  </p>
                )}
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Users size={14} />
                    {group.memberCount} members
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare size={14} />
                    {group.postCount} posts
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void openGroup(group.id)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-brand-dark hover:bg-slate-50"
                  >
                    View Group
                  </button>
                  {group.isJoined ? (
                    <button
                      type="button"
                      onClick={() => void handleLeave(group.id)}
                      className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      Joined
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleJoin(group.id)}
                      className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                    >
                      Join
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

