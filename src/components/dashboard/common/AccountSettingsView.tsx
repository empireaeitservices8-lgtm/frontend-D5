"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Bell,
  LifeBuoy,
  LogOut,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MailCheck,
  Send,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/authService";
import {
  notificationService,
  type NotificationPreference,
} from "@/services/notificationService";
import {
  supportService,
  type SupportTicketDto,
} from "@/services/supportService";

export default function AccountSettingsView() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDeactivatePassword, setShowDeactivatePassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [prefs, setPrefs] = useState<NotificationPreference | null>(null);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [tickets, setTickets] = useState<SupportTicketDto[]>([]);
  const [ticketCategory, setTicketCategory] = useState("General Support");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);

  const [deactivatePassword, setDeactivatePassword] = useState("");
  const [deactivating, setDeactivating] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [prefData, ticketData] = await Promise.all([
          notificationService.getPreferences(),
          supportService.listMyTickets(),
        ]);
        if (active) {
          setPrefs(prefData);
          setTickets(ticketData);
        }
      } catch {
        // Handled cleanly if unauthenticated
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 12) {
      setError("New password must contain at least 12 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Password updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update password"
      );
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleSavePreferences() {
    if (!prefs) return;
    setSavingPrefs(true);
    setError("");
    setMessage("");
    try {
      const updated = await notificationService.updatePreferences(prefs);
      setPrefs(updated);
      setMessage("Notification preferences saved.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save preferences"
      );
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleCreateTicket(e: FormEvent) {
    e.preventDefault();
    setSubmittingTicket(true);
    setError("");
    setMessage("");
    try {
      const created = await supportService.createTicket({
        category: ticketCategory,
        subject: ticketSubject,
        message: ticketMessage,
      });
      setTickets((prev) => [created, ...prev]);
      setTicketSubject("");
      setTicketMessage("");
      setMessage("Support ticket submitted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit support ticket"
      );
    } finally {
      setSubmittingTicket(false);
    }
  }

  async function handleRequestVerification() {
    setError("");
    setMessage("");
    try {
      await authService.requestEmailVerification();
      setMessage(
        "Verification instructions have been sent (check server console in development)."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to request verification"
      );
    }
  }

  async function handleLogoutAll() {
    setError("");
    try {
      await authService.logoutAll();
      await logout().catch(() => undefined);
      router.replace("/login");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign out all sessions"
      );
    }
  }

  async function handleDeactivate(e: FormEvent) {
    e.preventDefault();
    setDeactivating(true);
    setError("");
    try {
      await authService.deactivateAccount(deactivatePassword);
      router.replace("/login");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to deactivate account"
      );
    } finally {
      setDeactivating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Account Settings & Support
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your security, notification preferences, sessions, and support requests.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Change Password */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <LockKeyhole size={20} className="text-brand-secondary" />
            <h2 className="text-lg font-semibold text-brand-dark">
              Change Password
            </h2>
          </div>

          <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                required
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-4 pr-11 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                required
                minLength={12}
                placeholder="New password (minimum 12 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-4 pr-11 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-3 pl-4 pr-11 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
            >
              {savingPassword && <Loader2 size={16} className="animate-spin" />}
              Update Password
            </button>
          </form>
        </section>

        {/* Notification Preferences */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <Bell size={20} className="text-brand-secondary" />
            <h2 className="text-lg font-semibold text-brand-dark">
              Notification Preferences
            </h2>
          </div>

          {prefs && (
            <div className="mt-5 space-y-3">
              {(
                [
                  ["applicationUpdates", "Application status updates"],
                  ["interviewAlerts", "Interview scheduling & reminders"],
                  ["jobInvitations", "Employer job invitations"],
                  ["messages", "Direct messages"],
                  ["networkUpdates", "Professional connection updates"],
                  ["eventCourseUpdates", "Events & courses updates"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-3 text-sm text-slate-700"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) =>
                      setPrefs({ ...prefs, [key]: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-700"
                  />
                </label>
              ))}

              <button
                type="button"
                disabled={savingPrefs}
                onClick={handleSavePreferences}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
              >
                {savingPrefs && <Loader2 size={16} className="animate-spin" />}
                Save Preferences
              </button>
            </div>
          )}
        </section>

        {/* Email & Sessions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center gap-2">
            <MailCheck size={20} className="text-brand-secondary" />
            <h2 className="text-lg font-semibold text-brand-dark">
              Account & Sessions
            </h2>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            Signed in as <strong>{user?.email}</strong> ({user?.role})
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRequestVerification}
              className="rounded-xl border border-emerald-200 px-4 py-2.5 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
            >
              Send Email Verification Link
            </button>

            <button
              type="button"
              onClick={handleLogoutAll}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut size={16} />
              Sign Out All Sessions
            </button>
          </div>

          <form
            onSubmit={handleDeactivate}
            className="border-t border-slate-100 pt-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
              <ShieldAlert size={17} />
              Deactivate Account
            </div>
            <p className="text-xs text-slate-500">
              Enter your current password to deactivate your account and revoke
              all active sessions.
            </p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showDeactivatePassword ? "text" : "password"}
                  required
                  placeholder="Confirm password"
                  value={deactivatePassword}
                  onChange={(e) => setDeactivatePassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-3 pr-10 text-sm outline-none focus:border-red-400"
                />
                <button
                  type="button"
                  aria-label={showDeactivatePassword ? "Hide deactivation password" : "Show deactivation password"}
                  onClick={() => setShowDeactivatePassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showDeactivatePassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button
                type="submit"
                disabled={deactivating}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deactivating ? "Deactivating..." : "Deactivate"}
              </button>
            </div>
          </form>
        </section>

        {/* Support Tickets */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center gap-2">
            <LifeBuoy size={20} className="text-brand-secondary" />
            <h2 className="text-lg font-semibold text-brand-dark">
              Support Tickets
            </h2>
          </div>

          <form onSubmit={handleCreateTicket} className="space-y-3">
            <select
              value={ticketCategory}
              onChange={(e) => setTicketCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            >
              <option value="General Support">General Support</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="Account & Verification">
                Account & Verification
              </option>
              <option value="Billing & Membership">Billing & Membership</option>
            </select>
            <input
              type="text"
              required
              minLength={3}
              placeholder="Ticket subject"
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
            <textarea
              required
              minLength={10}
              rows={3}
              placeholder="Describe how our team can help..."
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={submittingTicket}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
            >
              <Send size={15} />
              {submittingTicket ? "Submitting..." : "Submit Support Ticket"}
            </button>
          </form>

          {tickets.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Recent Tickets
              </p>
              {tickets.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-brand-dark">
                      {t.subject}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-brand-secondary">
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-500">
                    {t.messages[t.messages.length - 1]?.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

