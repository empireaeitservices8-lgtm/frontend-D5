"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  ShieldAlert,
  BadgeCheck,
  Send,
  Clock,
} from "lucide-react";
import {
  employerService,
  type EmployerJobDto,
  type EmployerProfileDto,
} from "@/services/employerService";
import {
  billingService,
  type PlanEntitlementsDto,
} from "@/services/billingService";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500";

function toListText(items?: Array<{ description?: string; name?: string; qualification?: string }>) {
  if (!items || items.length === 0) return "";
  return items
    .map((item) => item.description || item.name || item.qualification || "")
    .filter(Boolean)
    .join("\n");
}

function splitLines(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function EmployerJobForm({
  initialJob,
}: {
  initialJob?: EmployerJobDto;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialJob);

  const [title, setTitle] = useState(initialJob?.title || "");
  const [specialty, setSpecialty] = useState(initialJob?.specialty || "");
  const [department, setDepartment] = useState(initialJob?.department || "");
  const [description, setDescription] = useState(initialJob?.description || "");
  const [jobType, setJobType] = useState<
    "FULL_TIME" | "PART_TIME" | "CONTRACT" | "LOCUM"
  >(initialJob?.jobType || "FULL_TIME");
  const [workMode, setWorkMode] = useState<"ON_SITE" | "REMOTE" | "HYBRID">(
    initialJob?.workMode || "ON_SITE"
  );
  const [country, setCountry] = useState(initialJob?.country || "India");
  const [state, setState] = useState(initialJob?.state || "");
  const [city, setCity] = useState(initialJob?.city || "");
  const [address, setAddress] = useState(initialJob?.address || "");
  const [experienceMin, setExperienceMin] = useState(
    String(initialJob?.experienceMin ?? 0)
  );
  const [experienceMax, setExperienceMax] = useState(
    initialJob?.experienceMax !== null && initialJob?.experienceMax !== undefined
      ? String(initialJob.experienceMax)
      : ""
  );
  const [salaryMin, setSalaryMin] = useState(
    initialJob?.salaryMin !== null && initialJob?.salaryMin !== undefined
      ? String(initialJob.salaryMin)
      : ""
  );
  const [salaryMax, setSalaryMax] = useState(
    initialJob?.salaryMax !== null && initialJob?.salaryMax !== undefined
      ? String(initialJob.salaryMax)
      : ""
  );
  const [salaryPeriod, setSalaryPeriod] = useState<
    "HOURLY" | "DAILY" | "MONTHLY" | "YEARLY"
  >(initialJob?.salaryPeriod || "MONTHLY");
  const [currency, setCurrency] = useState(initialJob?.currency || "INR");
  const [showSalary, setShowSalary] = useState(initialJob?.showSalary ?? true);
  const [vacancies, setVacancies] = useState(String(initialJob?.vacancies ?? 1));
  const [isUrgent, setIsUrgent] = useState(initialJob?.isUrgent ?? false);
  const [applicationDeadline, setApplicationDeadline] = useState(
    initialJob?.applicationDeadline
      ? initialJob.applicationDeadline.slice(0, 10)
      : ""
  );

  const [responsibilitiesText, setResponsibilitiesText] = useState(
    toListText(initialJob?.responsibilities)
  );
  const [qualificationsText, setQualificationsText] = useState(
    toListText(initialJob?.qualifications)
  );
  const [certificationsText, setCertificationsText] = useState(
    toListText(initialJob?.certifications)
  );
  const [benefitsText, setBenefitsText] = useState(
    toListText(initialJob?.benefits)
  );

  const [skills, setSkills] = useState<
    Array<{ name: string; isRequired: boolean }>
  >(
    initialJob?.skills?.map((s) => ({
      name: s.name,
      isRequired: s.isRequired,
    })) || []
  );
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState<EmployerProfileDto | null>(null);
  const [entitlements, setEntitlements] = useState<PlanEntitlementsDto | null>(
    null
  );
  const [loadingMeta, setLoadingMeta] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      employerService.getProfile().catch(() => null),
      billingService.getMySubscription().catch(() => null),
    ])
      .then(([prof, sub]) => {
        if (!active) return;
        setProfile(prof);
        setEntitlements(sub?.entitlements ?? null);
      })
      .finally(() => {
        if (active) setLoadingMeta(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const verificationStatus = profile?.verificationStatus ?? "PENDING";
  const isVerified = verificationStatus === "VERIFIED";
  const hasActivePlan = Boolean(entitlements?.hasActivePlan);
  const isReapprovalEdit = Boolean(
    isEditing &&
      initialJob &&
      (initialJob.status === "PUBLISHED" ||
        initialJob.approvalType === "MATERIAL_EDIT")
  );
  const hasJobQuota = Boolean(
    entitlements &&
      (entitlements.isUnlimitedJobPosts ||
        (entitlements.jobPostsRemaining ?? 0) > 0)
  );
  const canSubmitForApproval =
    isVerified && (isReapprovalEdit || (hasActivePlan && hasJobQuota));
  const isLockedStatus = Boolean(
    isEditing &&
      initialJob &&
      (initialJob.status === "PENDING_APPROVAL" ||
        initialJob.status === "ARCHIVED")
  );

  function addSkill() {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSkillInput("");
      return;
    }
    setSkills([...skills, { name: trimmed, isRequired: true }]);
    setSkillInput("");
  }

  async function submitJob(submitForApproval: boolean, event?: FormEvent) {
    event?.preventDefault();
    if (saving || isLockedStatus) return;
    setError("");
    setMessage("");

    if (description.trim().length < 20) {
      setError("Job description must be at least 20 characters.");
      return;
    }

    if (submitForApproval && !loadingMeta && !isVerified) {
      setError(
        "Organization verification must be VERIFIED before submitting a job for Admin approval. You can save as a draft while verification is pending."
      );
      return;
    }

    if (
      submitForApproval &&
      !loadingMeta &&
      !isReapprovalEdit &&
      (!hasActivePlan || !hasJobQuota)
    ) {
      setError(
        "An active Employer subscription with available job posting quota is required to submit a job for Admin approval."
      );
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: title.trim(),
        specialty: specialty.trim(),
        department: department.trim() || undefined,
        description: description.trim(),
        jobType,
        workMode,
        country: country.trim() || "India",
        state: state.trim(),
        city: city.trim(),
        address: address.trim() || undefined,
        experienceMin: Number(experienceMin) || 0,
        experienceMax: experienceMax ? Number(experienceMax) : null,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        salaryPeriod,
        currency: currency.trim().toUpperCase().slice(0, 3) || "INR",
        showSalary,
        vacancies: Math.max(1, Number(vacancies) || 1),
        isUrgent,
        applicationDeadline: applicationDeadline
          ? new Date(`${applicationDeadline}T23:59:59.000Z`).toISOString()
          : null,
        responsibilities: splitLines(responsibilitiesText).map((d) => ({
          description: d,
        })),
        qualifications: splitLines(qualificationsText).map((q) => ({
          qualification: q,
          isRequired: true,
        })),
        certifications: splitLines(certificationsText).map((c) => ({
          name: c,
          isRequired: true,
        })),
        skills,
        benefits: splitLines(benefitsText).map((b) => ({
          description: b,
        })),
      };

      const saved =
        isEditing && initialJob
          ? await employerService.updateJob(initialJob.id, payload)
          : await employerService.createJob(payload);

      if (
        submitForApproval &&
        (saved.status === "DRAFT" || saved.status === "REJECTED")
      ) {
        await employerService.submitJob(saved.id);
        setMessage("Your job has been submitted for Admin approval.");
      } else if (
        isEditing &&
        initialJob?.status === "PUBLISHED" &&
        saved.status === "PENDING_APPROVAL"
      ) {
        setMessage(
          "Changes saved. Material updates have been submitted for Admin approval."
        );
      } else {
        setMessage(
          isEditing ? "Job changes saved." : "Job saved as draft."
        );
      }

      router.push("/employer/jobs");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save job posting."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void submitJob(false, e)}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
          <BriefcaseBusiness size={22} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-brand-dark">
            {isEditing ? "Edit Job Posting" : "Job Details & Requirements"}
          </h2>
          <p className="text-xs text-slate-500">
            Save a draft anytime or submit to the Admin review queue once verified.
          </p>
        </div>
      </div>

      {!loadingMeta && (
        <div className="grid gap-3 md:grid-cols-2">
          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
              isVerified
                ? "border-emerald-200 bg-emerald-50/60 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            {isVerified ? (
              <BadgeCheck size={17} className="mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <ShieldAlert size={17} className="mt-0.5 shrink-0 text-amber-600" />
            )}
            <div>
              <p className="font-semibold">
                Organization Verification: {verificationStatus}
              </p>
              <p className="mt-0.5 leading-relaxed">
                {isVerified
                  ? "Verified organization — eligible to submit jobs for Admin approval."
                  : "You can save drafts now, but Admin approval submissions remain blocked until your organization is verified."}{" "}
                {!isVerified && (
                  <Link
                    href="/employer/verification"
                    className="font-semibold underline"
                  >
                    Go to Verification
                  </Link>
                )}
              </p>
            </div>
          </div>

          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
              isReapprovalEdit || (hasActivePlan && hasJobQuota)
                ? "border-slate-200 bg-slate-50 text-slate-700"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            <Clock size={17} className="mt-0.5 shrink-0 text-slate-600" />
            <div>
              <p className="font-semibold">
                {hasActivePlan
                  ? `${entitlements?.planName} — ${
                      entitlements?.isUnlimitedJobPosts
                        ? "Unlimited job postings"
                        : `${entitlements?.jobPostsRemaining ?? 0} of ${entitlements?.jobPostLimit ?? 0} job posts remaining`
                    }`
                  : "No active paid Employer plan"}
              </p>
              <p className="mt-0.5 leading-relaxed">
                {isReapprovalEdit
                  ? "Updating this published job will not consume additional job quota."
                  : hasActivePlan && hasJobQuota
                    ? "1 posting slot is reserved when submitted and finalized upon Admin approval."
                    : "Activate or upgrade an Employer plan to submit jobs for Admin approval."}{" "}
                {(!hasActivePlan || (!isReapprovalEdit && !hasJobQuota)) && (
                  <Link
                    href="/employer/membership"
                    className="font-semibold underline"
                  >
                    Manage Membership
                  </Link>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {initialJob?.status === "REJECTED" && initialJob.rejectionReason && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Previous Submission Rejected by Admin</p>
          <p className="mt-1">{initialJob.rejectionReason}</p>
          <p className="mt-1 text-xs text-red-700">
            Update the highlighted details below and click Resubmit for Admin Approval.
          </p>
        </div>
      )}

      {initialJob?.status === "PUBLISHED" && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-900">
          Non-material updates (vacancies, application deadline, urgent flag, or salary visibility) apply immediately. Changing title, specialty, description, job type, work mode, or location triggers Admin re-approval without charging additional quota.
        </div>
      )}

      {isLockedStatus && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {initialJob?.status === "PENDING_APPROVAL"
            ? "This job is currently awaiting Admin approval. Withdraw the submission from Manage Jobs if you need to edit it."
            : "Archived jobs cannot be edited."}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-slate-600">
            Job Title *
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Senior ICU Staff Nurse"
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Healthcare Specialty *
          </label>
          <input
            required
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="e.g., Critical Care / Cardiology"
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Department
          </label>
          <input
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g., Intensive Care Unit"
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Employment Type *
          </label>
          <select
            value={jobType}
            onChange={(e) =>
              setJobType(
                e.target.value as "FULL_TIME" | "PART_TIME" | "CONTRACT" | "LOCUM"
              )
            }
            className={inputClass}
          >
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="LOCUM">Locum</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Work Mode
          </label>
          <select
            value={workMode}
            onChange={(e) =>
              setWorkMode(e.target.value as "ON_SITE" | "REMOTE" | "HYBRID")
            }
            className={inputClass}
          >
            <option value="ON_SITE">On-site</option>
            <option value="HYBRID">Hybrid</option>
            <option value="REMOTE">Remote / Telehealth</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">City *</label>
          <input
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">State *</label>
          <input
            required
            value={state}
            onChange={(e) => setState(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">Country</label>
          <input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">Address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Min Experience (yrs)
            </label>
            <input
              type="number"
              min={0}
              value={experienceMin}
              onChange={(e) => setExperienceMin(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Max Experience (yrs)
            </label>
            <input
              type="number"
              min={0}
              value={experienceMax}
              onChange={(e) => setExperienceMax(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Vacancies *
            </label>
            <input
              type="number"
              min={1}
              required
              value={vacancies}
              onChange={(e) => setVacancies(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Application Deadline
            </label>
            <input
              type="date"
              value={applicationDeadline}
              onChange={(e) => setApplicationDeadline(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Salary Min
            </label>
            <input
              type="number"
              min={0}
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Salary Max
            </label>
            <input
              type="number"
              min={0}
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Salary Period
            </label>
            <select
              value={salaryPeriod}
              onChange={(e) =>
                setSalaryPeriod(
                  e.target.value as "HOURLY" | "DAILY" | "MONTHLY" | "YEARLY"
                )
              }
              className={inputClass}
            >
              <option value="MONTHLY">Monthly</option>
              <option value="YEARLY">Yearly</option>
              <option value="DAILY">Daily</option>
              <option value="HOURLY">Hourly</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Currency
            </label>
            <input
              maxLength={3}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 md:col-span-2">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={showSalary}
              onChange={(e) => setShowSalary(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Display salary publicly
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isUrgent}
              onChange={(e) => setIsUrgent(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            Mark as Urgent Hiring
          </label>
        </div>

        <div className="md:col-span-2">
          <label className="text-xs font-medium text-slate-600">
            Job Description * (min 20 characters)
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Key Responsibilities (one per line)
          </label>
          <textarea
            rows={4}
            value={responsibilitiesText}
            onChange={(e) => setResponsibilitiesText(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Required Qualifications (one per line)
          </label>
          <textarea
            rows={4}
            value={qualificationsText}
            onChange={(e) => setQualificationsText(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Certifications & Licenses (one per line)
          </label>
          <textarea
            rows={3}
            value={certificationsText}
            onChange={(e) => setCertificationsText(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600">
            Benefits & Perks (one per line)
          </label>
          <textarea
            rows={3}
            value={benefitsText}
            onChange={(e) => setBenefitsText(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className="text-xs font-medium text-slate-600">
            Clinical & Professional Skills
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add skill and press Enter"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={addSkill}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus size={15} />
              Add
            </button>
          </div>
          {skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((skill, idx) => (
                <span
                  key={`${skill.name}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
                >
                  {skill.name}
                  <button
                    type="button"
                    aria-label={`Remove ${skill.name}`}
                    onClick={() =>
                      setSkills(skills.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => router.push("/employer/jobs")}
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        {!isLockedStatus && (
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
          >
            {!isEditing
              ? "Save as Draft"
              : initialJob?.status === "DRAFT"
                ? "Save Draft"
                : "Save Changes"}
          </button>
        )}

        {(!isEditing ||
          initialJob?.status === "DRAFT" ||
          initialJob?.status === "REJECTED") && (
          <button
            type="button"
            disabled={saving || (!loadingMeta && !canSubmitForApproval)}
            onClick={() => void submitJob(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
            {initialJob?.status === "REJECTED"
              ? "Resubmit for Admin Approval"
              : "Submit for Admin Approval"}
          </button>
        )}
      </div>
    </form>
  );
}

