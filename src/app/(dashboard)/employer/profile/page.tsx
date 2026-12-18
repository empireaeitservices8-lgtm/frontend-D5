"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import SafeImage from "@/components/common/SafeImage";
import {
  Building2,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Image as ImageIcon,
} from "lucide-react";
import {
  employerService,
  type EmployerProfileDto,
} from "@/services/employerService";
import {
  DESIGNATION_VALIDATION_MESSAGE,
  PHONE_VALIDATION_MESSAGE,
  isValidDesignation,
  isValidPhoneNumber,
} from "@/utils/validation";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500";

export default function EmployerProfilePage() {
  const [profile, setProfile] = useState<EmployerProfileDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    organizationName: "",
    organizationType: "",
    designation: "",
    description: "",
    website: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    registrationNumber: "",
    establishedYear: "",
    employeeCount: "",
  });

  async function loadProfile() {
    try {
      setLoading(true);
      const data = await employerService.getProfile();
      setProfile(data);
      setForm({
        organizationName: data.organizationName || "",
        organizationType: data.organizationType || "",
        designation: data.designation || "",
        description: data.description || "",
        website: data.website || "",
        contactEmail: data.contactEmail || "",
        contactPhone: data.contactPhone || "",
        address: data.address || "",
        city: data.city || "",
        state: data.state || "",
        country: data.country || "India",
        pincode: data.pincode || "",
        registrationNumber: data.registrationNumber || "",
        establishedYear: data.establishedYear
          ? String(data.establishedYear)
          : "",
        employeeCount: data.employeeCount || "",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load organization profile."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadProfile(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setMessage("");

    if (form.designation.trim() && !isValidDesignation(form.designation)) {
      setError(DESIGNATION_VALIDATION_MESSAGE);
      return;
    }

    if (form.contactPhone.trim() && !isValidPhoneNumber(form.contactPhone)) {
      setError(PHONE_VALIDATION_MESSAGE);
      return;
    }

    setSaving(true);

    try {
      const updated = await employerService.updateProfile({
        organizationName: form.organizationName.trim(),
        organizationType: form.organizationType.trim(),
        designation: form.designation.trim().replace(/\s+/g, " "),
        description: form.description.trim(),
        website: form.website.trim() || null,
        contactEmail: form.contactEmail.trim() || null,
        contactPhone: form.contactPhone.trim().replace(/\s+/g, " "),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim() || "India",
        pincode: form.pincode.trim(),
        registrationNumber: form.registrationNumber.trim(),
        establishedYear: form.establishedYear
          ? Number(form.establishedYear)
          : null,
        employeeCount: form.employeeCount.trim(),
      });
      setProfile(updated);
      setMessage("Organization profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save organization profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoChange(file?: File) {
    if (!file) return;
    setUploadingLogo(true);
    setError("");
    setMessage("");
    try {
      const updated = await employerService.uploadLogo(file);
      setProfile(updated);
      setMessage("Organization logo uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload logo."
      );
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleCoverChange(file?: File) {
    if (!file) return;
    setUploadingCover(true);
    setError("");
    setMessage("");
    try {
      const updated = await employerService.uploadCover(file);
      setProfile(updated);
      setMessage("Cover image uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload cover image."
      );
    } finally {
      setUploadingCover(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-sm text-slate-500">
        <Loader2 size={22} className="mr-2 animate-spin text-brand-secondary" />
        Loading organization profile...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Organization Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Keep your hospital, clinic, or healthcare organization profile
            accurate for candidates.
          </p>
        </div>

        {profile && (
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
              Profile Completion: {profile.profileCompletion}%
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700">
              <ShieldCheck size={15} className="text-brand-secondary" />
              {profile.verificationStatus.replace("_", " ")}
            </span>
          </div>
        )}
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

      {/* Brand Media */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-brand-dark">
          Branding & Media
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-50">
              {profile?.logo ? (
                <SafeImage
                  src={profile.logo}
                  alt={profile.organizationName || "Organization logo"}
                  fill
                  sizes="64px"
                  className="object-contain"
                  fallback={<Building2 size={28} className="text-brand-secondary" />}
                />
              ) : (
                <Building2 size={28} className="text-brand-secondary" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-brand-dark">
                Organization Logo
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                PNG, JPG, or WEBP recommended.
              </p>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleLogoChange(e.target.files?.[0])}
              />
              <button
                type="button"
                disabled={uploadingLogo}
                onClick={() => logoInputRef.current?.click()}
                className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <UploadCloud size={14} />
                {uploadingLogo ? "Uploading..." : "Upload Logo"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4">
            <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
              {profile?.coverImage ? (
                <SafeImage
                  src={profile.coverImage}
                  alt="Cover"
                  fill
                  sizes="96px"
                  className="object-cover"
                  fallback={<ImageIcon size={24} className="text-slate-400" />}
                />
              ) : (
                <ImageIcon size={24} className="text-slate-400" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-brand-dark">
                Cover Image
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Wide banner displayed on your public employer page.
              </p>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleCoverChange(e.target.files?.[0])}
              />
              <button
                type="button"
                disabled={uploadingCover}
                onClick={() => coverInputRef.current?.click()}
                className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <UploadCloud size={14} />
                {uploadingCover ? "Uploading..." : "Upload Cover"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Organization Form */}
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="text-lg font-semibold text-brand-dark">
          Organization Details
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Organization Name *
            </label>
            <input
              required
              value={form.organizationName}
              onChange={(e) =>
                setForm({ ...form, organizationName: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Organization Type
            </label>
            <select
              value={form.organizationType}
              onChange={(e) =>
                setForm({ ...form, organizationType: e.target.value })
              }
              className={inputClass}
            >
              <option value="">Select type</option>
              <option value="Hospital">Hospital</option>
              <option value="Multi-Specialty Clinic">
                Multi-Specialty Clinic
              </option>
              <option value="Diagnostic Center">Diagnostic Center</option>
              <option value="Medical College">Medical College</option>
              <option value="Pharmacy / HealthTech">
                Pharmacy / HealthTech
              </option>
              <option value="Home Healthcare">Home Healthcare</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600">
              Contact Person Designation
            </label>
            <input
              value={form.designation}
              onChange={(e) =>
                setForm({ ...form, designation: e.target.value })
              }
              placeholder="e.g., Medical Superintendent / HR Lead"
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Website URL
            </label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Contact Number
            </label>
            <input
              value={form.contactPhone}
              onChange={(e) =>
                setForm({ ...form, contactPhone: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600">
              Registration Number
            </label>
            <input
              value={form.registrationNumber}
              onChange={(e) =>
                setForm({ ...form, registrationNumber: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-600">
                Established Year
              </label>
              <input
                type="number"
                min={1850}
                max={2030}
                value={form.establishedYear}
                onChange={(e) =>
                  setForm({ ...form, establishedYear: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                Employee Count
              </label>
              <select
                value={form.employeeCount}
                onChange={(e) =>
                  setForm({ ...form, employeeCount: e.target.value })
                }
                className={inputClass}
              >
                <option value="">Select range</option>
                <option value="1-50">1-50</option>
                <option value="51-200">51-200</option>
                <option value="201-500">201-500</option>
                <option value="501-1000">501-1000</option>
                <option value="1000+">1000+</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              Street Address
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">State</label>
            <input
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Country
            </label>
            <input
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Pincode
            </label>
            <input
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              Organization Description
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe your facilities, clinical specialties, and workplace culture..."
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? "Saving..." : "Save Organization Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

