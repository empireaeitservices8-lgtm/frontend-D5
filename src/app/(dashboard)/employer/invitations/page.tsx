"use client";

import { useEffect, useState } from "react";
import { Mail, Loader2, AlertCircle } from "lucide-react";
import { employerService } from "@/services/employerService";

export default function EmployerInvitationsPage() {
  const [items, setItems] = useState<
    Awaited<ReturnType<typeof employerService.listSentInvitations>>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    employerService
      .listSentInvitations()
      .then(setItems)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Unable to load invitations."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const badgeColors: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-700",
    ACCEPTED: "bg-emerald-50 text-emerald-700",
    DECLINED: "bg-red-50 text-red-700",
    EXPIRED: "bg-slate-100 text-slate-500",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Sent Job Invitations
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track candidate responses to invitations sent from Talent Search.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={16} className="mr-2 inline" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
          Loading invitations...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <Mail size={36} className="mx-auto text-brand-secondary" />
          <p className="mt-3 text-sm text-slate-500">
            No job invitations sent yet. Visit Talent Search to invite
            candidates.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((inv) => (
            <div
              key={inv.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-brand-dark">
                    {inv.candidateName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {inv.candidateDesignation} · Role: {inv.jobTitle}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    badgeColors[inv.status] || "bg-slate-100 text-slate-600"
                  }`}
                >
                  {inv.status}
                </span>
              </div>
              <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-700">
                {inv.message}
              </p>
              <div className="mt-3 flex justify-between text-[11px] text-slate-400">
                <span>
                  Sent: {new Date(inv.receivedAt).toLocaleDateString("en-IN")}
                </span>
                <span>
                  Expires: {new Date(inv.expiresAt).toLocaleDateString("en-IN")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

