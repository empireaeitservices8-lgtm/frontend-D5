
"use client";

import { useState } from "react";
import type {
  ChangeEvent,
  ReactNode,
} from "react";

import {
  User,
  Camera,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  ShieldCheck,
  Languages,
  MapPin,
  Plus,
  Trash2,
  X,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Settings,
  LockKeyhole,
} from "lucide-react";

import { useJobSeekerProfile } from "@/hooks/useJobSeekerProfile";
import PortfolioManagerSection from "./PortfolioManagerSection";

import type {
  JobSeekerProfile,
  UpdateProfilePayload,
} from "@/types/profile";
import {
  DESIGNATION_VALIDATION_MESSAGE,
  NAME_VALIDATION_MESSAGE,
  PHONE_VALIDATION_MESSAGE,
  isValidDesignation,
  isValidPersonalName,
  isValidPhoneNumber,
  normalizePersonalName,
} from "@/utils/validation";

// ==========================================
// SHARED STYLES
// ==========================================

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50 disabled:opacity-60";

const addButtonClass =
  "inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:opacity-50";

// ==========================================
// REUSABLE FORM COMPONENTS
// ==========================================

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>

      {children}
    </label>
  );
}

function Section({
  title,
  description,
  icon,
  action,
  children,
}: {
  title: string;
  description?: string;
  icon: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            {icon}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-sm text-slate-500">
                {description}
              </p>
            )}
          </div>
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

function RemoveButton({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Remove record"
      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

function Toggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
      <div>
        <p className="text-sm font-medium text-slate-800">
          {title}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked
            ? "bg-emerald-600"
            : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked
              ? "translate-x-5"
              : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

// ==========================================
// COLLECTION TYPES
// ==========================================

type CollectionKey =
  | "education"
  | "workExperience"
  | "certifications"
  | "registrations"
  | "languages";

// ==========================================
// MAIN PROFILE COMPONENT
// ==========================================

export default function ProfileOverview() {
  const {
    profile,
    setProfile,
    loading,
    saving,
    uploading,
    hasLoaded,
    error,
    success,
    fetchProfile,
    updateField,
    saveProfile,
    uploadImage,
    clearMessages,
  } = useJobSeekerProfile();

  const [skillInput, setSkillInput] = useState("");
  const [validationError, setValidationError] = useState("");

  const displayError = validationError || error;
  const busy = loading || saving || uploading;

  const completion = Math.min(
    100,
    Math.max(0, profile.profileCompletion ?? 0)
  );

  const initials =
    profile.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0).toUpperCase())
      .join("") || "JS";

  // ==========================================
  // COLLECTION HANDLERS
  // ==========================================

  const addItem = <K extends CollectionKey,>(
    field: K,
    item: JobSeekerProfile[K][number]
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: [
        ...previous[field],
        item,
      ],
    }));
  };

  const updateItem = <K extends CollectionKey,>(
    field: K,
    index: number,
    changes: Partial<JobSeekerProfile[K][number]>
  ) => {
    setProfile((previous) => ({
      ...previous,

      [field]: previous[field].map(
        (item, itemIndex) =>
          itemIndex === index
            ? { ...item, ...changes }
            : item
      ),
    }));
  };

  const removeItem = (
    field: CollectionKey,
    index: number
  ) => {
    setProfile((previous) => ({
      ...previous,

      [field]: previous[field].filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  // ==========================================
  // CAREER PREFERENCES
  // ==========================================

  const updatePreference = <
    K extends keyof JobSeekerProfile["careerPreferences"],
  >(
    field: K,
    value: JobSeekerProfile["careerPreferences"][K]
  ) => {
    setProfile((previous) => ({
      ...previous,

      careerPreferences: {
        ...previous.careerPreferences,
        [field]: value,
      },
    }));
  };

  // ==========================================
  // SKILLS
  // ==========================================

  const addSkill = () => {
    const skill = skillInput
      .trim()
      .replace(/\s+/g, " ");

    if (!skill) return;

    setProfile((previous) => {
      const exists = previous.skills.some(
        (item) =>
          item.toLowerCase() === skill.toLowerCase()
      );

      if (exists) return previous;

      return {
        ...previous,
        skills: [...previous.skills, skill],
      };
    });

    setSkillInput("");
  };

  const removeSkill = (skill: string) => {
    setProfile((previous) => ({
      ...previous,
      skills: previous.skills.filter(
        (item) => item !== skill
      ),
    }));
  };

  // ==========================================
  // PROFILE IMAGE UPLOAD
  // ==========================================

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    await uploadImage(file);

    event.target.value = "";
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const handleSave = async () => {
    setValidationError("");

    if (!isValidPersonalName(profile.fullName)) {
      setValidationError(NAME_VALIDATION_MESSAGE);
      return;
    }

    if (profile.phone && profile.phone.trim() && !isValidPhoneNumber(profile.phone)) {
      setValidationError(PHONE_VALIDATION_MESSAGE);
      return;
    }

    if (
      profile.designation &&
      profile.designation.trim() &&
      !isValidDesignation(profile.designation)
    ) {
      setValidationError(DESIGNATION_VALIDATION_MESSAGE);
      return;
    }

    const invalidWorkDesignation = profile.workExperience.find(
      (item) => !isValidDesignation(item.designation || "")
    );
    if (invalidWorkDesignation) {
      setValidationError(
        `Work experience designation "${invalidWorkDesignation.designation || "(empty)"}" is invalid. ${DESIGNATION_VALIDATION_MESSAGE}`
      );
      return;
    }

    const payload: UpdateProfilePayload = {
      fullName: normalizePersonalName(profile.fullName),
      phone: profile.phone ? profile.phone.trim().replace(/\s+/g, " ") : "",

      city: profile.city,
      state: profile.state,
      country: profile.country,

      designation: profile.designation,
      specialty: profile.specialty,
      experienceYears: Number(
        profile.experienceYears
      ),

      professionalSummary:
        profile.professionalSummary,

      education: profile.education.map((item) => ({
        ...item,
        graduationYear: Number(
          item.graduationYear
        ),
      })),

      workExperience:
        profile.workExperience.map((item) => ({
          ...item,

          endDate: item.currentlyWorking
            ? null
            : item.endDate || null,
        })),

      skills: profile.skills,

      certifications:
        profile.certifications.map((item) => ({
          ...item,
          expiryDate: item.expiryDate || null,
        })),

      registrations:
        profile.registrations.map((item) => ({
          ...item,
          expiryDate: item.expiryDate || null,
        })),

      languages: profile.languages,

      careerPreferences: {
        ...profile.careerPreferences,

        expectedSalary:
          profile.careerPreferences.expectedSalary === null
            ? null
            : Number(
                profile.careerPreferences.expectedSalary
              ),
      },

      visibleToEmployers:
        profile.visibleToEmployers,

      showContactDetails:
        profile.showContactDetails,

      openToWork: profile.openToWork,
    };

    await saveProfile(payload);
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-3">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />

        <p className="text-sm text-slate-500">
          Loading your profile...
        </p>
      </div>
    );
  }

  // ==========================================
  // FETCH ERROR
  // ==========================================

  if (!hasLoaded) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-10 w-10 text-red-500" />

        <h2 className="text-lg font-semibold text-slate-800">
          Unable to load profile
        </h2>

        <p className="text-sm text-slate-500">
          {error || "Please try again."}
        </p>

        <button
          type="button"
          onClick={() => void fetchProfile()}
          className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm text-white"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your professional profile and career
            preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {displayError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />

          <span className="flex-1">{displayError}</span>

          <button
            type="button"
            onClick={() => {
              setValidationError("");
              clearMessages();
            }}
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />

          <span className="flex-1">{success}</span>

          <button
            type="button"
            onClick={clearMessages}
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <fieldset
        disabled={busy}
        className="min-w-0 space-y-6"
      >

        {/* PROFILE HEADER */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-28 bg-gradient-to-r from-emerald-950 via-emerald-800 to-emerald-500" />

          <div className="px-6 pb-6">
            <div className="flex flex-wrap items-end gap-5">

              <div className="relative -mt-12">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-emerald-100 text-3xl font-bold text-emerald-800 shadow-md">

                  {profile.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.profileImage}
                      alt={profile.fullName || "Profile"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                <label
                  htmlFor="profile-image"
                  className={`absolute bottom-0 right-0 rounded-full border-2 border-white bg-emerald-700 p-2.5 text-white shadow ${
                    busy
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer hover:bg-emerald-800"
                  }`}
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </label>

                <input
                  id="profile-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={busy}
                  className="hidden"
                />
              </div>

              <div className="flex-1 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    {profile.fullName}
                  </h2>

                  {profile.isVerified && (
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  )}
                </div>

                <p className="mt-1 text-sm font-medium text-slate-600">
                  {profile.designation ||
                    "Add your professional designation"}
                </p>

                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin className="h-4 w-4" />

                  {[
                    profile.city,
                    profile.state,
                    profile.country,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Add location"}
                </p>
              </div>

              {profile.openToWork && (
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  Open to Work
                </span>
              )}
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Profile photo: JPG, PNG or WEBP. Maximum 5 MB.
            </p>
          </div>
        </div>

        {/* PROFILE COMPLETION */}

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="h-5 w-5 text-emerald-700" />

              <h2 className="font-semibold text-emerald-950">
                Profile Completion
              </h2>
            </div>

            <span className="text-xl font-bold text-emerald-700">
              {completion}%
            </span>
          </div>

          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-emerald-800">
            Complete your profile to improve your visibility
            to healthcare employers.
          </p>
        </div>

        {/* PERSONAL INFORMATION */}

        <Section
          title="Personal Information"
          description="Manage your basic information and contact details."
          icon={<User className="h-5 w-5" />}
        >
          <div className="grid gap-5 md:grid-cols-2">

            <Field label="Full Name">
              <input
                className={inputClass}
                value={profile.fullName}
                onChange={(e) =>
                  updateField("fullName", e.target.value)
                }
              />
            </Field>

            <Field label="Email Address">
              <input
                type="email"
                className={`${inputClass} cursor-not-allowed bg-slate-50`}
                value={profile.email}
                readOnly
              />
            </Field>

            <Field label="Phone Number">
              <input
                type="tel"
                className={inputClass}
                value={profile.phone ?? ""}
                onChange={(e) =>
                  updateField("phone", e.target.value)
                }
              />
            </Field>

            <Field label="Country">
              <input
                className={inputClass}
                value={profile.country}
                onChange={(e) =>
                  updateField("country", e.target.value)
                }
              />
            </Field>

            <Field label="State">
              <input
                className={inputClass}
                value={profile.state ?? ""}
                onChange={(e) =>
                  updateField("state", e.target.value)
                }
              />
            </Field>

            <Field label="City">
              <input
                className={inputClass}
                value={profile.city ?? ""}
                onChange={(e) =>
                  updateField("city", e.target.value)
                }
              />
            </Field>

          </div>
        </Section>

        {/* PROFESSIONAL INFORMATION */}

        <Section
          title="Professional Information"
          description="Tell employers about your healthcare expertise."
          icon={<BriefcaseBusiness className="h-5 w-5" />}
        >
          <div className="grid gap-5 md:grid-cols-2">

            <Field label="Professional Designation">
              <input
                className={inputClass}
                placeholder="Registered Nurse"
                value={profile.designation ?? ""}
                onChange={(e) =>
                  updateField("designation", e.target.value)
                }
              />
            </Field>

            <Field label="Specialty">
              <input
                className={inputClass}
                placeholder="Critical Care Nursing"
                value={profile.specialty ?? ""}
                onChange={(e) =>
                  updateField("specialty", e.target.value)
                }
              />
            </Field>

            <Field label="Years of Experience">
              <input
                type="number"
                min={0}
                max={80}
                className={inputClass}
                value={profile.experienceYears}
                onChange={(e) =>
                  updateField(
                    "experienceYears",
                    Number(e.target.value)
                  )
                }
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="Professional Summary">
                <textarea
                  rows={5}
                  maxLength={5000}
                  className={inputClass}
                  placeholder="Describe your professional experience, expertise and career goals."
                  value={profile.professionalSummary ?? ""}
                  onChange={(e) =>
                    updateField(
                      "professionalSummary",
                      e.target.value
                    )
                  }
                />
              </Field>
            </div>

          </div>
        </Section>

        {/* EDUCATION */}

        <Section
          title="Education"
          description="Add your academic qualifications."
          icon={<GraduationCap className="h-5 w-5" />}
          action={
            <button
              type="button"
              className={addButtonClass}
              onClick={() =>
                addItem("education", {
                  degree: "",
                  institution: "",
                  specialization: "",
                  graduationYear: new Date().getFullYear(),
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Education
            </button>
          }
        >
          {profile.education.length === 0 && (
            <EmptyState message="No education details added yet." />
          )}

          <div className="space-y-4">
            {profile.education.map((item, index) => (
              <div
                key={item.id ?? `education-${index}`}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Qualification {index + 1}
                  </h3>

                  <RemoveButton
                    onClick={() =>
                      removeItem("education", index)
                    }
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">

                  <Field label="Degree">
                    <input
                      className={inputClass}
                      value={item.degree}
                      placeholder="BSc Nursing"
                      onChange={(e) =>
                        updateItem("education", index, {
                          degree: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Institution">
                    <input
                      className={inputClass}
                      value={item.institution}
                      onChange={(e) =>
                        updateItem("education", index, {
                          institution: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Specialization">
                    <input
                      className={inputClass}
                      value={item.specialization ?? ""}
                      onChange={(e) =>
                        updateItem("education", index, {
                          specialization: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Graduation Year">
                    <input
                      type="number"
                      min={1900}
                      max={2100}
                      className={inputClass}
                      value={item.graduationYear}
                      onChange={(e) =>
                        updateItem("education", index, {
                          graduationYear: Number(
                            e.target.value
                          ),
                        })
                      }
                    />
                  </Field>

                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* WORK EXPERIENCE */}

        <Section
          title="Work Experience"
          description="Add your previous and current employment."
          icon={<BriefcaseBusiness className="h-5 w-5" />}
          action={
            <button
              type="button"
              className={addButtonClass}
              onClick={() =>
                addItem("workExperience", {
                  organization: "",
                  designation: "",
                  startDate: "",
                  endDate: null,
                  currentlyWorking: false,
                  responsibilities: "",
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Experience
            </button>
          }
        >
          {profile.workExperience.length === 0 && (
            <EmptyState message="No work experience added yet." />
          )}

          <div className="space-y-4">
            {profile.workExperience.map((item, index) => (
              <div
                key={item.id ?? `experience-${index}`}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Experience {index + 1}
                  </h3>

                  <RemoveButton
                    onClick={() =>
                      removeItem("workExperience", index)
                    }
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">

                  <Field label="Organization">
                    <input
                      className={inputClass}
                      value={item.organization}
                      onChange={(e) =>
                        updateItem("workExperience", index, {
                          organization: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Designation">
                    <input
                      className={inputClass}
                      value={item.designation}
                      onChange={(e) =>
                        updateItem("workExperience", index, {
                          designation: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Start Date">
                    <input
                      type="date"
                      className={inputClass}
                      value={item.startDate}
                      onChange={(e) =>
                        updateItem("workExperience", index, {
                          startDate: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="End Date">
                    <input
                      type="date"
                      className={inputClass}
                      disabled={item.currentlyWorking}
                      value={item.endDate ?? ""}
                      onChange={(e) =>
                        updateItem("workExperience", index, {
                          endDate: e.target.value || null,
                        })
                      }
                    />
                  </Field>

                  <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
                    <input
                      type="checkbox"
                      className="accent-emerald-600"
                      checked={item.currentlyWorking}
                      onChange={(e) =>
                        updateItem("workExperience", index, {
                          currentlyWorking: e.target.checked,
                          endDate: e.target.checked
                            ? null
                            : item.endDate,
                        })
                      }
                    />

                    I currently work here
                  </label>

                  <div className="md:col-span-2">
                    <Field label="Responsibilities">
                      <textarea
                        rows={3}
                        className={inputClass}
                        value={item.responsibilities ?? ""}
                        onChange={(e) =>
                          updateItem("workExperience", index, {
                            responsibilities: e.target.value,
                          })
                        }
                      />
                    </Field>
                  </div>

                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* SKILLS */}

        <Section
          title="Professional Skills"
          description="Highlight your clinical and professional skills."
          icon={<Award className="h-5 w-5" />}
        >
          <div className="flex gap-3">
            <input
              className={inputClass}
              placeholder="Enter a skill"
              maxLength={150}
              value={skillInput}
              onChange={(e) =>
                setSkillInput(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />

            <button
              type="button"
              onClick={addSkill}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
              >
                {skill}

                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  onClick={() => removeSkill(skill)}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          {profile.skills.length === 0 && (
            <p className="mt-3 text-sm text-slate-400">
              No skills added yet.
            </p>
          )}
        </Section>

        {/* CERTIFICATIONS */}

        <Section
          title="Certifications"
          description="Add professional training and certificates."
          icon={<Award className="h-5 w-5" />}
          action={
            <button
              type="button"
              className={addButtonClass}
              onClick={() =>
                addItem("certifications", {
                  name: "",
                  issuingOrganization: "",
                  issueDate: "",
                  expiryDate: null,
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Certification
            </button>
          }
        >
          {profile.certifications.length === 0 && (
            <EmptyState message="No certifications added yet." />
          )}

          <div className="space-y-4">
            {profile.certifications.map((item, index) => (
              <div
                key={item.id ?? `certificate-${index}`}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Certification {index + 1}
                  </h3>

                  <RemoveButton
                    onClick={() =>
                      removeItem("certifications", index)
                    }
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">

                  <Field label="Certification Name">
                    <input
                      className={inputClass}
                      value={item.name}
                      onChange={(e) =>
                        updateItem("certifications", index, {
                          name: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Issuing Organization">
                    <input
                      className={inputClass}
                      value={item.issuingOrganization}
                      onChange={(e) =>
                        updateItem("certifications", index, {
                          issuingOrganization: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Issue Date">
                    <input
                      type="date"
                      className={inputClass}
                      value={item.issueDate}
                      onChange={(e) =>
                        updateItem("certifications", index, {
                          issueDate: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Expiry Date (Optional)">
                    <input
                      type="date"
                      className={inputClass}
                      value={item.expiryDate ?? ""}
                      onChange={(e) =>
                        updateItem("certifications", index, {
                          expiryDate: e.target.value || null,
                        })
                      }
                    />
                  </Field>

                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* PROFESSIONAL REGISTRATIONS */}

        <Section
          title="Professional Registrations"
          description="Add your healthcare council and licensing details."
          icon={<ShieldCheck className="h-5 w-5" />}
          action={
            <button
              type="button"
              className={addButtonClass}
              onClick={() =>
                addItem("registrations", {
                  councilName: "",
                  registrationNumber: "",
                  registrationDate: "",
                  expiryDate: null,
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Registration
            </button>
          }
        >
          {profile.registrations.length === 0 && (
            <EmptyState message="No professional registrations added yet." />
          )}

          <div className="space-y-4">
            {profile.registrations.map((item, index) => (
              <div
                key={item.id ?? `registration-${index}`}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Registration {index + 1}
                  </h3>

                  <RemoveButton
                    onClick={() =>
                      removeItem("registrations", index)
                    }
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">

                  <Field label="Council Name">
                    <input
                      className={inputClass}
                      value={item.councilName}
                      onChange={(e) =>
                        updateItem("registrations", index, {
                          councilName: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Registration Number">
                    <input
                      className={inputClass}
                      value={item.registrationNumber}
                      onChange={(e) =>
                        updateItem("registrations", index, {
                          registrationNumber: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Registration Date">
                    <input
                      type="date"
                      className={inputClass}
                      value={item.registrationDate}
                      onChange={(e) =>
                        updateItem("registrations", index, {
                          registrationDate: e.target.value,
                        })
                      }
                    />
                  </Field>

                  <Field label="Expiry Date (Optional)">
                    <input
                      type="date"
                      className={inputClass}
                      value={item.expiryDate ?? ""}
                      onChange={(e) =>
                        updateItem("registrations", index, {
                          expiryDate: e.target.value || null,
                        })
                      }
                    />
                  </Field>

                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* LANGUAGES */}

        <Section
          title="Languages"
          description="Specify your language proficiency."
          icon={<Languages className="h-5 w-5" />}
          action={
            <button
              type="button"
              className={addButtonClass}
              onClick={() =>
                addItem("languages", {
                  language: "",
                  proficiency: "Intermediate",
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Language
            </button>
          }
        >
          {profile.languages.length === 0 && (
            <EmptyState message="No languages added yet." />
          )}

          <div className="space-y-3">
            {profile.languages.map((item, index) => (
              <div
                key={item.id ?? `language-${index}`}
                className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 p-4"
              >
                <div className="min-w-[150px] flex-1">
                  <Field label="Language">
                    <input
                      className={inputClass}
                      placeholder="English"
                      value={item.language}
                      onChange={(e) =>
                        updateItem("languages", index, {
                          language: e.target.value,
                        })
                      }
                    />
                  </Field>
                </div>

                <div className="min-w-[150px] flex-1">
                  <Field label="Proficiency">
                    <select
                      className={inputClass}
                      value={item.proficiency}
                      onChange={(e) =>
                        updateItem("languages", index, {
                          proficiency: e.target.value,
                        })
                      }
                    >
                      <option value="Beginner">
                        Beginner
                      </option>

                      <option value="Intermediate">
                        Intermediate
                      </option>

                      <option value="Advanced">
                        Advanced
                      </option>

                      <option value="Fluent">
                        Fluent
                      </option>

                      <option value="Native">
                        Native
                      </option>
                    </select>
                  </Field>
                </div>

                <RemoveButton
                  onClick={() =>
                    removeItem("languages", index)
                  }
                />
              </div>
            ))}
          </div>
        </Section>

        {/* CAREER PREFERENCES */}

        <Section
          title="Career Preferences"
          description="Help employers understand your preferred opportunities."
          icon={<Settings className="h-5 w-5" />}
        >
          <div className="grid gap-5 md:grid-cols-2">

            <Field label="Preferred Location">
              <input
                className={inputClass}
                value={
                  profile.careerPreferences.preferredLocation
                }
                onChange={(e) =>
                  updatePreference(
                    "preferredLocation",
                    e.target.value
                  )
                }
              />
            </Field>

            <Field label="Preferred Job Type">
              <select
                className={inputClass}
                value={
                  profile.careerPreferences.preferredJobType
                }
                onChange={(e) =>
                  updatePreference(
                    "preferredJobType",
                    e.target.value
                  )
                }
              >
                <option value="">Select job type</option>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="LOCUM">Locum</option>
              </select>
            </Field>

            <Field label="Expected Monthly Salary (INR)">
              <input
                type="number"
                min={0}
                className={inputClass}
                value={
                  profile.careerPreferences.expectedSalary ?? ""
                }
                onChange={(e) =>
                  updatePreference(
                    "expectedSalary",
                    e.target.value === ""
                      ? null
                      : Number(e.target.value)
                  )
                }
              />
            </Field>

            <Field label="Availability">
              <select
                className={inputClass}
                value={
                  profile.careerPreferences.availability
                }
                onChange={(e) =>
                  updatePreference(
                    "availability",
                    e.target.value
                  )
                }
              >
                <option value="">Select availability</option>

                <option value="Immediately Available">
                  Immediately Available
                </option>

                <option value="Within 15 Days">
                  Within 15 Days
                </option>

                <option value="Within 30 Days">
                  Within 30 Days
                </option>

                <option value="Within 60 Days">
                  Within 60 Days
                </option>

                <option value="Not Currently Available">
                  Not Currently Available
                </option>
              </select>
            </Field>

            <div className="md:col-span-2">
              <Toggle
                title="Willing to Relocate"
                description="I am open to opportunities in other locations."
                checked={
                  profile.careerPreferences.willingToRelocate
                }
                onChange={(value) =>
                  updatePreference(
                    "willingToRelocate",
                    value
                  )
                }
              />
            </div>

          </div>
        </Section>

        {/* PRIVACY SETTINGS */}

        <Section
          title="Privacy Settings"
          description="Manage your profile visibility preferences."
          icon={<LockKeyhole className="h-5 w-5" />}
        >
          <div className="space-y-3">

            <Toggle
              title="Visible to Employers"
              description="Allow employers to discover your professional profile."
              checked={profile.visibleToEmployers}
              onChange={(value) =>
                updateField("visibleToEmployers", value)
              }
            />

            <Toggle
              title="Show Contact Details"
              description="Allow permitted employers to view your contact information."
              checked={profile.showContactDetails}
              onChange={(value) =>
                updateField("showContactDetails", value)
              }
            />

            <Toggle
              title="Open to Work"
              description="Indicate that you are looking for new opportunities."
              checked={profile.openToWork}
              onChange={(value) =>
                updateField("openToWork", value)
              }
            />

          </div>
        </Section>

      </fieldset>

      {/* BOTTOM SAVE BUTTON */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-500">
          Remember to save your profile changes.
        </p>

        <button
          type="button"
          onClick={handleSave}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {saving ? "Saving Changes..." : "Save Changes"}
        </button>
      </div>

      {/* PUBLIC PORTFOLIO MANAGER */}
      <PortfolioManagerSection />

    </div>
  );
}
