"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Flag, Layers, Loader2, Plus } from "lucide-react";
import { adminService } from "@/services/adminService";

type NetworkGroupRow = Awaited<ReturnType<typeof adminService.listNetworkGroups>>[number];
type NetworkReportRow = Awaited<
  ReturnType<typeof adminService.listNetworkReports>
>["items"][number];

export default function AdminNetworkModerationPanel() {
  const [groups, setGroups] = useState<NetworkGroupRow[]>([]);
  const [reports, setReports] = useState<NetworkReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  // Create group form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [gList, rList] = await Promise.all([
        adminService.listNetworkGroups(),
        adminService.listNetworkReports(),
      ]);
      setGroups(gList);
      setReports(rList.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load network moderation data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(id);
  }, [loadData]);

  async function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFeedback("");
    setCreating(true);
    try {
      await adminService.createNetworkGroup({
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        specialty: specialty.trim(),
        description: description.trim(),
        isActive: true,
      });
      setName("");
      setSlug("");
      setSpecialty("");
      setDescription("");
      setFeedback("Specialty group created.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create group.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleGroup(group: NetworkGroupRow) {
    setError("");
    setFeedback("");
    try {
      await adminService.updateNetworkGroup(group.id, { isActive: !group.isActive });
      setFeedback(`${group.name} marked ${!group.isActive ? "active" : "inactive"}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update group.");
    }
  }

  async function handleModerateTarget(
    report: NetworkReportRow,
    contentStatus: "PUBLISHED" | "HIDDEN" | "REMOVED"
  ) {
    setError("");
    setFeedback("");
    try {
      const reason =
        contentStatus === "PUBLISHED"
          ? undefined
          : `Content ${contentStatus.toLowerCase()} by Admin moderation`;
      if (report.targetType === "POST" && report.postId) {
        await adminService.moderateNetworkPost(report.postId, {
          status: contentStatus,
          moderationReason: reason,
        });
      } else if (report.targetType === "COMMENT" && report.commentId) {
        await adminService.moderateNetworkComment(report.commentId, {
          status: contentStatus,
          moderationReason: reason,
        });
      }
      setFeedback(`Reported ${report.targetType.toLowerCase()} set to ${contentStatus}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to moderate content.");
    }
  }

  async function handleResolveReport(
    reportId: string,
    status: "DISMISSED" | "ACTION_TAKEN"
  ) {
    setError("");
    setFeedback("");
    try {
      await adminService.resolveNetworkReport(reportId, {
        status,
        adminNotes:
          status === "DISMISSED"
            ? "Report reviewed and dismissed by Admin"
            : "Moderation action verified",
      });
      setFeedback(`Network report marked ${status}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resolve report.");
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} />
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* Reported Posts & Comments */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
            <Flag size={18} className="text-red-500" />
            Professional Network Content Reports
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Review reported feed posts and comments. Moderation logs are audited without auto-suspending users.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
            <Loader2 size={15} className="animate-spin" />
            Loading network reports...
          </div>
        ) : reports.length === 0 ? (
          <p className="text-xs text-slate-500">No network content reports found.</p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 p-4 text-xs"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="font-semibold text-brand-dark">
                    [{rep.targetType}] {rep.authorName} · Reason: {rep.reason}
                  </p>
                  <p className="rounded-lg bg-slate-50 p-2 text-slate-700">
                    {rep.contentPreview || "(Content unavailable)"}
                  </p>
                  {rep.description && (
                    <p className="text-slate-500">Reporter note: {rep.description}</p>
                  )}
                  <p className="text-[11px] text-slate-400">
                    Report Status: <strong>{rep.status}</strong> · Content Status:{" "}
                    <strong>{rep.contentStatus}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {rep.contentStatus !== "HIDDEN" && (
                    <button
                      type="button"
                      onClick={() => void handleModerateTarget(rep, "HIDDEN")}
                      className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      Hide Content
                    </button>
                  )}
                  {rep.contentStatus !== "PUBLISHED" && (
                    <button
                      type="button"
                      onClick={() => void handleModerateTarget(rep, "PUBLISHED")}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      Restore
                    </button>
                  )}
                  {rep.status === "OPEN" && (
                    <button
                      type="button"
                      onClick={() => void handleResolveReport(rep.id, "DISMISSED")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Dismiss Report
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Specialty Groups Management */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
            <Layers size={18} className="text-brand-secondary" />
            Manage Specialty Groups
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Create, update, or activate/deactivate healthcare specialty communities.
          </p>
        </div>

        <form onSubmit={handleCreateGroup} className="grid gap-3 md:grid-cols-4">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Group Name (e.g. Critical Care Physicians)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="slug-id (e.g. critical-care)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            required
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Specialty (e.g. Critical Care)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
          >
            <Plus size={14} />
            Add Group
          </button>
          <input
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Group description (min 10 characters)..."
            className="md:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
        </form>

        <div className="divide-y divide-slate-100">
          {groups.map((g) => (
            <div
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
            >
              <div>
                <p className="font-semibold text-brand-dark">
                  {g.name}{" "}
                  <span className="font-normal text-slate-500">({g.specialty})</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Slug: {g.slug} · {g.memberCount} members · {g.postCount} posts
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleToggleGroup(g)}
                className={`rounded-lg px-3 py-1.5 font-semibold ${
                  g.isActive
                    ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {g.isActive ? "Active (Click to Deactivate)" : "Inactive (Activate)"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

