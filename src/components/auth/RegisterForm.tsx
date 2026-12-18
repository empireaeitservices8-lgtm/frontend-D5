"use client";

import {
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  Building2,
  BriefcaseBusiness,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

import {
  dashboardRoutes,
  type RegistrationRole,
  type RegisterPayload,
} from "@/types/auth";
import {
  DESIGNATION_VALIDATION_MESSAGE,
  NAME_VALIDATION_MESSAGE,
  PHONE_VALIDATION_MESSAGE,
  isValidDesignation,
  isValidPersonalName,
  isValidPhoneNumber,
  normalizePersonalName,
} from "@/utils/validation";

interface RegisterFormProps {
  initialRole?: RegistrationRole;
}

interface FieldProps {
  label: string;
  id: string;
  icon: ReactNode;
  children: ReactNode;
}

const inputClass =
  "h-12 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50";

function Field({
  label,
  id,
  icon,
  children,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>

        {children}
      </div>
    </div>
  );
}

export default function RegisterForm({
  initialRole = "JOB_SEEKER",
}: RegisterFormProps) {
  const router = useRouter();
  const { register } = useAuth();

  const [role, setRole] =
    useState<RegistrationRole>(initialRole);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    organizationName: "",
    organizationType: "",
    designation: "",
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = <
    K extends keyof typeof form,
  >(
    key: K,
    value: (typeof form)[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!isValidPersonalName(form.fullName)) {
      setError(NAME_VALIDATION_MESSAGE);
      return;
    }

    if (!form.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (form.phone.trim() && !isValidPhoneNumber(form.phone)) {
      setError(PHONE_VALIDATION_MESSAGE);
      return;
    }

    if (form.designation.trim() && !isValidDesignation(form.designation)) {
      setError(DESIGNATION_VALIDATION_MESSAGE);
      return;
    }

    if (form.password.length < 12) {
      setError(
        "Password must contain at least 12 characters."
      );
      return;
    }

    if (
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (role === "EMPLOYER") {
      if (!form.organizationName.trim()) {
        setError("Please enter your organization name.");
        return;
      }

      if (!form.organizationType) {
        setError("Please select an organization type.");
        return;
      }
    }

    if (!form.acceptTerms) {
      setError(
        "Please accept the terms and conditions."
      );
      return;
    }

    try {
      setLoading(true);

      const payload: RegisterPayload = {
        fullName: normalizePersonalName(form.fullName),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim().replace(/\s+/g, " "),
        password: form.password,
        role,
        acceptTerms: form.acceptTerms,

        ...(form.designation.trim()
          ? {
              designation: form.designation.trim(),
            }
          : {}),

        ...(role === "EMPLOYER"
          ? {
              organizationName:
                form.organizationName.trim(),

              organizationType:
                form.organizationType,
            }
          : {}),
      };

      const user = await register(payload);

      router.replace(
        dashboardRoutes[user.role]
      );

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-lg">
      {/* Heading */}

      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">
          Create your account
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Join D5 Connect and discover new opportunities
          in healthcare.
        </p>
      </div>

      {/* Role selection */}

      <div className="mb-6">
        <label className="mb-3 block text-sm font-medium text-slate-700">
          Register as
        </label>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            aria-pressed={role === "JOB_SEEKER"}
            onClick={() => {
              setRole("JOB_SEEKER");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-medium transition ${
              role === "JOB_SEEKER"
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-500 hover:border-emerald-300"
            }`}
          >
            <UserRound className="h-5 w-5" />
            Job Seeker
          </button>

          <button
            type="button"
            disabled={loading}
            aria-pressed={role === "EMPLOYER"}
            onClick={() => {
              setRole("EMPLOYER");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-medium transition ${
              role === "EMPLOYER"
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-slate-200 text-slate-500 hover:border-emerald-300"
            }`}
          >
            <Building2 className="h-5 w-5" />
            Employer
          </button>
        </div>
      </div>

      {/* Error message */}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* Full name */}

        <Field
          id="fullName"
          label="Full Name *"
          icon={<UserRound className="h-5 w-5" />}
        >
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={(e) =>
              updateField("fullName", e.target.value)
            }
            maxLength={150}
            required
            disabled={loading}
            className={inputClass}
          />
        </Field>

        {/* Email */}

        <Field
          id="email"
          label="Email Address *"
          icon={<Mail className="h-5 w-5" />}
        >
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            value={form.email}
            onChange={(e) =>
              updateField("email", e.target.value)
            }
            maxLength={255}
            required
            disabled={loading}
            className={inputClass}
          />
        </Field>

        {/* Phone */}

        <Field
          id="phone"
          label="Phone Number"
          icon={<Phone className="h-5 w-5" />}
        >
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={(e) =>
              updateField("phone", e.target.value)
            }
            maxLength={20}
            disabled={loading}
            className={inputClass}
          />
        </Field>

        {/* Employer-specific fields */}

        {role === "EMPLOYER" && (
          <div className="space-y-5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <Building2 className="h-5 w-5" />
              Organization Details
            </h2>

            <Field
              id="organizationName"
              label="Organization Name *"
              icon={<Building2 className="h-5 w-5" />}
            >
              <input
                id="organizationName"
                type="text"
                placeholder="Hospital or organization name"
                value={form.organizationName}
                onChange={(e) =>
                  updateField(
                    "organizationName",
                    e.target.value
                  )
                }
                maxLength={255}
                required
                disabled={loading}
                className={inputClass}
              />
            </Field>

            <Field
              id="organizationType"
              label="Organization Type *"
              icon={<Building2 className="h-5 w-5" />}
            >
              <select
                id="organizationType"
                value={form.organizationType}
                onChange={(e) =>
                  updateField(
                    "organizationType",
                    e.target.value
                  )
                }
                required
                disabled={loading}
                className={inputClass}
              >
                <option value="">
                  Select organization type
                </option>

                <option value="Hospital">
                  Hospital
                </option>

                <option value="Clinic">
                  Clinic
                </option>

                <option value="Diagnostic Centre">
                  Diagnostic Centre
                </option>

                <option value="Medical College">
                  Medical College
                </option>

                <option value="Pharmaceutical Company">
                  Pharmaceutical Company
                </option>

                <option value="Healthcare Agency">
                  Healthcare Agency
                </option>

                <option value="Home Healthcare">
                  Home Healthcare
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </Field>
          </div>
        )}

        {/* Designation */}

        <Field
          id="designation"
          label={
            role === "EMPLOYER"
              ? "Your Designation"
              : "Professional Designation"
          }
          icon={
            <BriefcaseBusiness className="h-5 w-5" />
          }
        >
          <input
            id="designation"
            type="text"
            placeholder={
              role === "EMPLOYER"
                ? "e.g. HR Manager"
                : "e.g. Registered Nurse"
            }
            value={form.designation}
            onChange={(e) =>
              updateField("designation", e.target.value)
            }
            maxLength={150}
            disabled={loading}
            className={inputClass}
          />
        </Field>

        {/* Password */}

        <Field
          id="password"
          label="Password *"
          icon={<LockKeyhole className="h-5 w-5" />}
        >
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={form.password}
            onChange={(e) =>
              updateField("password", e.target.value)
            }
            minLength={12}
            required
            disabled={loading}
            className={`${inputClass} pr-12`}
          />

          <button
            type="button"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            onClick={() =>
              setShowPassword(!showPassword)
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </Field>

        <p className="-mt-3 text-xs text-slate-500">
          Password must contain at least 12 characters.
        </p>

        {/* Confirm password */}

        <Field
          id="confirmPassword"
          label="Confirm Password *"
          icon={<LockKeyhole className="h-5 w-5" />}
        >
          <input
            id="confirmPassword"
            type={
              showConfirmPassword
                ? "text"
                : "password"
            }
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={form.confirmPassword}
            onChange={(e) =>
              updateField(
                "confirmPassword",
                e.target.value
              )
            }
            required
            disabled={loading}
            className={`${inputClass} pr-12`}
          />

          <button
            type="button"
            aria-label={
              showConfirmPassword
                ? "Hide confirmation password"
                : "Show confirmation password"
            }
            onClick={() =>
              setShowConfirmPassword(
                !showConfirmPassword
              )
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          >
            {showConfirmPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </Field>

        {/* Terms and conditions */}

        <div className="flex items-start gap-3">
          <input
            id="acceptTerms"
            type="checkbox"
            checked={form.acceptTerms}
            onChange={(e) =>
              updateField(
                "acceptTerms",
                e.target.checked
              )
            }
            required
            disabled={loading}
            className="mt-1 h-4 w-4 shrink-0 accent-emerald-700"
          />

          <label
            htmlFor="acceptTerms"
            className="text-sm leading-6 text-slate-600"
          >
            I agree to the{" "}

            <Link
              href="/terms"
              target="_blank"
              className="font-medium text-emerald-700 hover:underline"
            >
              Terms and Conditions
            </Link>

            {" "}and{" "}

            <Link
              href="/privacy"
              target="_blank"
              className="font-medium text-emerald-700 hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </label>
        </div>

        {/* Submit button */}

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle className="h-5 w-5 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Login link */}

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}

        <Link
          href={`/login?role=${
            role === "JOB_SEEKER"
              ? "job-seeker"
              : "employer"
          }`}
          className="font-semibold text-emerald-700 hover:underline"
        >
          Sign In
        </Link>
      </p>

      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
        <ShieldCheck className="h-4 w-4" />
        Your information is securely protected
      </div>
    </div>
  );
}