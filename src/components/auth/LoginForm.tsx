"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  UserRound,
  Building2,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

import {
  dashboardRoutes,
  type UserRole,
} from "@/types/auth";

type PublicLoginRole = "JOB_SEEKER" | "EMPLOYER";

interface LoginFormProps {
  initialRole?: UserRole;
  redirectTo?: string;
  adminOnly?: boolean;
}

const publicRoles: Array<{
  value: PublicLoginRole;
  label: string;
}> = [
  {
    value: "JOB_SEEKER",
    label: "Job Seeker",
  },
  {
    value: "EMPLOYER",
    label: "Employer",
  },
];

function getSafeRedirectPath(
  redirectTo: string | undefined,
  dashboardPath: string
): string {
  if (!redirectTo) return dashboardPath;
  const trimmed = redirectTo.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.includes("..") ||
    /[\u0000-\u001f]/.test(trimmed)
  ) {
    return dashboardPath;
  }
  const pathOnly = trimmed.split(/[?#]/)[0];
  if (
    pathOnly === dashboardPath ||
    pathOnly.startsWith(`${dashboardPath}/`)
  ) {
    return trimmed;
  }
  return dashboardPath;
}

export default function LoginForm({
  initialRole = "JOB_SEEKER",
  redirectTo,
  adminOnly = false,
}: LoginFormProps) {
  const router = useRouter();
  const { login } = useAuth();

  const resolvedPublicInitialRole: PublicLoginRole =
    initialRole === "EMPLOYER" ? "EMPLOYER" : "JOB_SEEKER";

  const [publicRole, setPublicRole] = useState<PublicLoginRole>(
    resolvedPublicInitialRole
  );
  const role: UserRole = adminOnly ? "ADMIN" : publicRole;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roleQuery =
    role === "JOB_SEEKER"
      ? "job-seeker"
      : role === "EMPLOYER"
        ? "employer"
        : "admin";

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const user = await login({
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      const dashboardPath =
        dashboardRoutes[user.role];

      const safeRedirect = getSafeRedirectPath(redirectTo, dashboardPath);

      router.replace(safeRedirect);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      {/* Heading */}

      <div className="mb-8">
        {adminOnly && (
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </div>
        )}

        <h1 className="text-3xl font-bold text-slate-900">
          {adminOnly ? "Administrator sign in" : "Welcome back"}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {adminOnly
            ? "Sign in with an authorized D5 Connect administrator account."
            : "Sign in to your D5 Connect account."}
        </p>
      </div>

      {/* Role dropdown for public login (Job Seeker & Employer only) */}

      {!adminOnly && (
        <div className="mb-6">
          <label
            htmlFor="login-role"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Sign in as
          </label>

          <div className="relative">
            {publicRole === "EMPLOYER" ? (
              <Building2 className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            ) : (
              <UserRound className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            )}

            <select
              id="login-role"
              value={publicRole}
              disabled={loading}
              onChange={(event) => {
                const nextRole =
                  event.target.value === "EMPLOYER"
                    ? "EMPLOYER"
                    : "JOB_SEEKER";
                setPublicRole(nextRole);
                setError("");
              }}
              className="h-12 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-11 pr-10 text-sm font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50"
            >
              {publicRoles.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      )}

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

      {/* Login form */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* Email */}

        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Email address
          </label>

          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        {/* Password */}

        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Password
          </label>

          <div className="relative">
            <LockKeyhole className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-12 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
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
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Forgot password */}

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            Forgot password?
          </Link>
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
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Registration link */}

      {role !== "ADMIN" && (
        <p className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have an account?{" "}

          <Link
            href={`/register?role=${roleQuery}`}
            className="font-semibold text-emerald-700 hover:underline"
          >
            Create an account
          </Link>
        </p>
      )}

      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
        <ShieldCheck className="h-4 w-4" />
        Secure authentication
      </div>
    </div>
  );
}