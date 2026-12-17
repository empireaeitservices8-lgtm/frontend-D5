"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  MessageSquareMore,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { adminService } from "@/services/adminService";

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Array<Record<string, unknown>>>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.listTickets({
        status: statusFilter || undefined,
      });
      setTickets(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load tickets.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    const id = window.setTimeout(() => void loadTickets(), 0);
    return () => window.clearTimeout(id);
  }, [loadTickets]);

  const activeTicket = tickets.find((t) => String(t.id) === selectedId);

  async function handleReply(e: FormEvent) {
    e.preventDefault();
    if (!selectedId || !replyText.trim()) return;
    setError("");
    try {
      await adminService.replyTicket(selectedId, replyText.trim());
      setReplyText("");
      await loadTickets();
      setMessage("Reply sent to user.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send reply.");
    }
  }

  async function handleStatusUpdate(id: string, nextStatus: string) {
    try {
      await adminService.updateTicket(id, { status: nextStatus });
      await loadTickets();
      setMessage(`Ticket status updated to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update status.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Support Tickets
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review, reply to, and resolve helpdesk requests from users.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
              <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
              Loading tickets...
            </div>
          ) : tickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No support tickets found.
            </div>
          ) : (
            tickets.map((t) => {
              const id = String(t.id);
              const user = t.user as Record<string, string> | undefined;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedId(id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selectedId === id
                      ? "border-brand-primary bg-emerald-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-dark">
                      {String(t.subject)}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold">
                      {String(t.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {user?.fullName || "User"} ({user?.email}) ·{" "}
                    {String(t.category)}
                  </p>
                </button>
              );
            })
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          {!activeTicket ? (
            <div className="py-16 text-center text-sm text-slate-500">
              <MessageSquareMore size={32} className="mx-auto text-slate-300" />
              <p className="mt-3">Select a support ticket to inspect and reply.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-lg font-semibold text-brand-dark">
                    {String(activeTicket.subject)}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {String(activeTicket.category)} · Priority:{" "}
                    {String(activeTicket.priority)}
                  </p>
                </div>
                <select
                  value={String(activeTicket.status)}
                  onChange={(e) =>
                    void handleStatusUpdate(String(activeTicket.id), e.target.value)
                  }
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div className="max-h-72 space-y-2 overflow-y-auto">
                {(
                  (activeTicket.messages as Array<Record<string, unknown>>) || []
                ).map((m) => (
                  <div
                    key={String(m.id)}
                    className={`rounded-xl p-3 text-xs ${
                      m.isAdminReply
                        ? "bg-emerald-50 text-emerald-900"
                        : "bg-slate-50 text-slate-700"
                    }`}
                  >
                    <p className="font-semibold">
                      {m.isAdminReply ? "Support Team" : "User"} ·{" "}
                      {new Date(String(m.createdAt)).toLocaleString("en-IN")}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{String(m.message)}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleReply} className="space-y-3 border-t border-slate-100 pt-3">
                <textarea
                  required
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your reply to the user..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white hover:bg-brand-secondary"
                >
                  <Send size={14} />
                  Send Reply
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

