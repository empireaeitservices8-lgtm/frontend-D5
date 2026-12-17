"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CreditCard, Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Array<Record<string, unknown>>>([]);
  const [name, setName] = useState("");
  const [audience, setAudience] = useState<"JOB_SEEKER" | "EMPLOYER">(
    "EMPLOYER"
  );
  const [description, setDescription] = useState("");
  const [monthlyPrice, setMonthlyPrice] = useState("0");
  const [yearlyPrice, setYearlyPrice] = useState("0");
  const [jobPostLimit, setJobPostLimit] = useState("");
  const [talentSearchLimit, setTalentSearchLimit] = useState("");
  const [featuredJobAccess, setFeaturedJobAccess] = useState(false);
  const [featuresText, setFeaturesText] = useState("");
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

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await adminService.createPlan({
        name: name.trim(),
        audience,
        description: description.trim(),
        monthlyPrice: Number(monthlyPrice) || 0,
        yearlyPrice: Number(yearlyPrice) || 0,
        currency: "INR",
        jobPostLimit: jobPostLimit ? Number(jobPostLimit) : null,
        talentSearchLimit: talentSearchLimit ? Number(talentSearchLimit) : null,
        featuredJobAccess,
        features: featuresText
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean),
        isActive: true,
      });
      setName("");
      setDescription("");
      setFeaturesText("");
      await loadPlans();
      setMessage("Membership plan created.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create plan.");
    }
  }

  async function toggleActive(id: string, currentActive: boolean) {
    try {
      await adminService.updatePlan(id, { isActive: !currentActive });
      await loadPlans();
      setMessage("Membership plan status updated.");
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
          Configure pricing tiers and feature entitlements for Job Seekers and
          Employers.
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
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
          <Plus size={18} className="text-brand-secondary" />
          Create Membership Plan
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Plan Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Audience *
            </label>
            <select
              value={audience}
              onChange={(e) =>
                setAudience(e.target.value as "JOB_SEEKER" | "EMPLOYER")
              }
              className={inputClass}
            >
              <option value="EMPLOYER">Employer</option>
              <option value="JOB_SEEKER">Job Seeker</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-600">
                Monthly (INR)
              </label>
              <input
                type="number"
                min={0}
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                Yearly (INR)
              </label>
              <input
                type="number"
                min={0}
                value={yearlyPrice}
                onChange={(e) => setYearlyPrice(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Job Post Limit (blank = unlimited)
            </label>
            <input
              type="number"
              min={0}
              value={jobPostLimit}
              onChange={(e) => setJobPostLimit(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Talent Search Limit
            </label>
            <input
              type="number"
              min={0}
              value={talentSearchLimit}
              onChange={(e) => setTalentSearchLimit(e.target.value)}
              className={inputClass}
            />
          </div>
          <label className="flex items-center gap-2 pt-6 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={featuredJobAccess}
              onChange={(e) => setFeaturedJobAccess(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Includes Featured Job Access
          </label>
          <div className="md:col-span-3">
            <label className="text-xs font-medium text-slate-600">
              Description *
            </label>
            <input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-medium text-slate-600">
              Features (one per line)
            </label>
            <textarea
              rows={3}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          Create Plan
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => {
          const id = String(p.id);
          const active = Boolean(p.isActive);
          return (
            <div
              key={id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold text-brand-secondary">
                    {String(p.audience)}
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
              <p className="mt-3 text-lg font-bold text-brand-dark">
                INR {Number(p.monthlyPrice).toLocaleString("en-IN")}/mo · INR{" "}
                {Number(p.yearlyPrice).toLocaleString("en-IN")}/yr
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

