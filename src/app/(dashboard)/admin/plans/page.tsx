"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CreditCard,
  Plus,
  Pencil,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import { derivePlanFeatures } from "@/constants/subscriptionPlans";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

interface PlanFormState {
  name: string;
  audience: "JOB_SEEKER" | "EMPLOYER";
  description: string;
  price: string;
  durationMonths: string;
  applicationLimit: string;
  isUnlimitedApplications: boolean;
  jobPostLimit: string;
  isUnlimitedJobPosts: boolean;
  talentSearchAccess: boolean;
  viewApplicantsAccess: boolean;
  chatAccess: boolean;
  newsPostAccess: boolean;
  portfolioAccess: boolean;
  featuredProfileAccess: boolean;
  featuredJobAccess: boolean;
  isPopular: boolean;
  featuresText: string;
}

const emptyForm: PlanFormState = {
  name: "",
  audience: "EMPLOYER",
  description: "",
  price: "0",
  durationMonths: "1",
  applicationLimit: "0",
  isUnlimitedApplications: false,
  jobPostLimit: "0",
  isUnlimitedJobPosts: false,
  talentSearchAccess: false,
  viewApplicantsAccess: true,
  chatAccess: false,
  newsPostAccess: false,
  portfolioAccess: false,
  featuredProfileAccess: false,
  featuredJobAccess: false,
  isPopular: false,
  featuresText: "",
};

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PlanFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadPlans() {
    try {
      const data = await adminService.listPlans();
      setPlans(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load plans.");
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadPlans(), 0);
    return () => window.clearTimeout(id);
  }, []);

  function startEdit(p: Record<string, unknown>) {
    setEditingId(String(p.id));
    setMessage("");
    setError("");
    const feats = Array.isArray(p.features)
      ? (p.features as string[]).join("\n")
      : "";
    setForm({
      name: String(p.name || ""),
      audience:
        String(p.audience) === "JOB_SEEKER" ? "JOB_SEEKER" : "EMPLOYER",
      description: String(p.description || ""),
      price: String(Number(p.price ?? p.monthlyPrice ?? 0)),
      durationMonths: String(Number(p.durationMonths ?? 1)),
      applicationLimit: String(Number(p.applicationLimit ?? 0)),
      isUnlimitedApplications: Boolean(p.isUnlimitedApplications),
      jobPostLimit: String(Number(p.jobPostLimit ?? 0)),
      isUnlimitedJobPosts: Boolean(p.isUnlimitedJobPosts),
      talentSearchAccess: Boolean(p.talentSearchAccess),
      viewApplicantsAccess: Boolean(p.viewApplicantsAccess ?? true),
      chatAccess: Boolean(p.chatAccess),
      newsPostAccess: Boolean(p.newsPostAccess),
      portfolioAccess: Boolean(p.portfolioAccess),
      featuredProfileAccess: Boolean(p.featuredProfileAccess),
      featuredJobAccess: Boolean(p.featuredJobAccess),
      isPopular: Boolean(p.isPopular),
      featuresText: feats,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      audience: form.audience,
      description: form.description.trim(),
      price: Number(form.price) || 0,
      durationMonths: Math.max(1, Number(form.durationMonths) || 1),
      applicationLimit: form.isUnlimitedApplications
        ? 0
        : Math.max(0, Number(form.applicationLimit) || 0),
      isUnlimitedApplications: form.isUnlimitedApplications,
      jobPostLimit: form.isUnlimitedJobPosts
        ? 0
        : Math.max(0, Number(form.jobPostLimit) || 0),
      isUnlimitedJobPosts: form.isUnlimitedJobPosts,
      talentSearchAccess: form.talentSearchAccess,
      viewApplicantsAccess: form.viewApplicantsAccess,
      chatAccess: form.chatAccess,
      newsPostAccess: form.newsPostAccess,
      portfolioAccess: form.portfolioAccess,
      featuredProfileAccess: form.featuredProfileAccess,
      featuredJobAccess: form.featuredJobAccess,
      isPopular: form.isPopular,
      features: form.featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await adminService.updatePlan(editingId, payload);
        setMessage(
          "Membership plan updated. Existing active subscriptions retain their purchased snapshot."
        );
      } else {
        await adminService.createPlan({ ...payload, isActive: true });
        setMessage("Membership plan created.");
      }
      resetForm();
      await loadPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save plan.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(id: string, currentActive: boolean) {
    setError("");
    setMessage("");
    try {
      await adminService.updatePlan(id, { isActive: !currentActive });
      await loadPlans();
      setMessage(
        !currentActive
          ? "Membership plan activated."
          : "Membership plan deactivated (existing subscriptions unaffected)."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update plan.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Membership Plans
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure prices, durations (months), quotas, and capabilities. Edits
          apply to new purchases only without altering active subscriber
          snapshots.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
            {editingId ? (
              <>
                <Pencil size={18} className="text-brand-secondary" />
                Edit Membership Plan
              </>
            ) : (
              <>
                <Plus size={18} className="text-brand-secondary" />
                Create Membership Plan
              </>
            )}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <X size={14} />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Plan Name *
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Audience *
            </label>
            <select
              disabled={Boolean(editingId)}
              value={form.audience}
              onChange={(e) =>
                setForm({
                  ...form,
                  audience: e.target.value as "JOB_SEEKER" | "EMPLOYER",
                })
              }
              className={inputClass}
            >
              <option value="EMPLOYER">Employer</option>
              <option value="JOB_SEEKER">Job Seeker</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Price (INR) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Duration (Months) *
            </label>
            <input
              type="number"
              min={1}
              max={36}
              required
              value={form.durationMonths}
              onChange={(e) =>
                setForm({ ...form, durationMonths: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600">
              Application Limit
            </label>
            <input
              type="number"
              min={0}
              disabled={form.isUnlimitedApplications}
              value={form.applicationLimit}
              onChange={(e) =>
                setForm({ ...form, applicationLimit: e.target.value })
              }
              className={inputClass}
            />
            <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={form.isUnlimitedApplications}
                onChange={(e) =>
                  setForm({
                    ...form,
                    isUnlimitedApplications: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-emerald-700"
              />
              Unlimited applications
            </label>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600">
              Job Post Limit
            </label>
            <input
              type="number"
              min={0}
              disabled={form.isUnlimitedJobPosts}
              value={form.jobPostLimit}
              onChange={(e) =>
                setForm({ ...form, jobPostLimit: e.target.value })
              }
              className={inputClass}
            />
            <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={form.isUnlimitedJobPosts}
                onChange={(e) =>
                  setForm({
                    ...form,
                    isUnlimitedJobPosts: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-emerald-700"
              />
              Unlimited job posts
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 md:col-span-2">
            {(
              [
                ["talentSearchAccess", "Talent Search"],
                ["viewApplicantsAccess", "View Applicants"],
                ["chatAccess", "Chat Access"],
                ["newsPostAccess", "News Posting"],
                ["portfolioAccess", "Portfolio Listing"],
                ["featuredProfileAccess", "Featured Profile"],
                ["featuredJobAccess", "Featured Jobs"],
                ["isPopular", "Mark Popular"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2 text-xs text-slate-700"
              >
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) =>
                    setForm({ ...form, [key]: e.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-700"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="md:col-span-4">
            <label className="text-xs font-medium text-slate-600">
              Description *
            </label>
            <input
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="md:col-span-4">
            <label className="text-xs font-medium text-slate-600">
              Features (one per line)
            </label>
            <textarea
              rows={3}
              value={form.featuresText}
              onChange={(e) =>
                setForm({ ...form, featuresText: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Save Changes" : "Create Plan"}
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => {
          const id = String(p.id);
          const active = Boolean(p.isActive);
          const duration = Number(p.durationMonths ?? 1);
          const price = Number(p.price ?? p.monthlyPrice ?? 0);
          return (
            <div
              key={id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-brand-secondary">
                      {String(p.audience)} · {String(p.code)}
                    </span>
                    <h3 className="mt-1 font-semibold text-brand-dark">
                      <CreditCard size={15} className="mr-1.5 inline" />
                      {String(p.name)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleActive(id, active)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {active ? "Active" : "Inactive"}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  {String(p.description)}
                </p>

                <p className="mt-3 text-xl font-bold text-brand-dark">
                  ₹{price.toLocaleString("en-IN")}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    / {duration === 1 ? "1 month" : `${duration} months`}
                  </span>
                </p>

                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  {String(p.audience) === "JOB_SEEKER" ? (
                    <p>
                      Applications:{" "}
                      {p.isUnlimitedApplications
                        ? "Unlimited"
                        : String(p.applicationLimit ?? 0)}
                    </p>
                  ) : (
                    <p>
                      Job Posts:{" "}
                      {p.isUnlimitedJobPosts
                        ? "Unlimited"
                        : String(p.jobPostLimit ?? 0)}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500">
                    {[
                      String(p.audience) === "EMPLOYER" &&
                        Boolean(p.viewApplicantsAccess ?? true) &&
                        "View Applicants",
                      Boolean(p.chatAccess) && "Chat",
                      Boolean(p.newsPostAccess) && "News",
                      Boolean(p.portfolioAccess) && "Portfolio",
                      Boolean(p.featuredProfileAccess) && "Featured Profile",
                      Boolean(p.talentSearchAccess) && "Talent Search",
                      Boolean(p.featuredJobAccess) && "Featured Jobs",
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Basic access only"}
                  </p>
                  <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                    {derivePlanFeatures({
                      audience:
                        String(p.audience) === "JOB_SEEKER"
                          ? "JOB_SEEKER"
                          : "EMPLOYER",
                      durationMonths: duration,
                      applicationLimit: Number(p.applicationLimit ?? 0),
                      isUnlimitedApplications: Boolean(
                        p.isUnlimitedApplications
                      ),
                      jobPostLimit: Number(p.jobPostLimit ?? 0),
                      isUnlimitedJobPosts: Boolean(p.isUnlimitedJobPosts),
                      talentSearchAccess: Boolean(p.talentSearchAccess),
                      viewApplicantsAccess: Boolean(
                        p.viewApplicantsAccess ?? true
                      ),
                      chatAccess: Boolean(p.chatAccess),
                      newsPostAccess: Boolean(p.newsPostAccess),
                      portfolioAccess: Boolean(p.portfolioAccess),
                      featuredProfileAccess: Boolean(p.featuredProfileAccess),
                      featuredJobAccess: Boolean(p.featuredJobAccess),
                      features: p.features,
                    })
                      .slice(0, 5)
                      .map((feat) => (
                        <li key={feat} className="truncate">
                          • {feat}
                        </li>
                      ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-400">
                  {String(p.subscriptionsCount ?? 0)} subscription(s)
                </span>
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-brand-primary hover:bg-emerald-50"
                >
                  <Pencil size={13} />
                  Edit
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
