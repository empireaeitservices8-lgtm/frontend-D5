"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Sliders, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";
import AccountSettingsView from "@/components/dashboard/common/AccountSettingsView";

export default function AdminPlatformSettingsPage() {
  const [settings, setSettings] = useState<Array<Record<string, unknown>>>([]);
  const [key, setKey] = useState("platform_name");
  const [value, setValue] = useState("D5 Connect");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadSettings() {
    try {
      const data = await adminService.listSettings();
      setSettings(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load settings."
      );
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadSettings(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await adminService.saveSetting({
        key: key.trim(),
        value: value.trim(),
        description: description.trim() || undefined,
      });
      await loadSettings();
      setMessage(`Setting "${key}" saved.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save setting.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Platform Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure global platform parameters and manage your administrator
          account.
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

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
          <Sliders size={18} className="text-brand-secondary" />
          Global Configuration
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-600">Key *</label>
            <input
              required
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Value *</label>
            <input
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Description
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Save size={15} />
          Save Configuration
        </button>

        {settings.length > 0 && (
          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-3">
            {settings.map((s) => (
              <div
                key={String(s.id)}
                className="flex items-center justify-between py-2 text-xs"
              >
                <span className="font-mono font-semibold text-brand-dark">
                  {String(s.key)}
                </span>
                <span className="text-slate-600">{String(s.value)}</span>
              </div>
            ))}
          </div>
        )}
      </form>

      <AccountSettingsView />
    </div>
  );
}

