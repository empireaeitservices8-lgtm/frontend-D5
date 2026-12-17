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
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

import {
  dashboardRoutes,
  type UserRole,
} from "@/types/auth";

interface LoginFormProps {
  initialRole?: UserRole;
  redirectTo?: string;
}

const roles = [
  {
    value: "JOB_SEEKER" as const,
    label: "Job Seeker",
    icon: UserRound,
  },
  {
    value: "EMPLOYER" as const,
    label: "Employer",
    icon: Building2,
  },
  {
    value: "ADMIN" as const,
    label: "Admin",
    icon: ShieldCheck,
  },
];

export default function LoginForm({
  initialRole = "JOB_SEEKER",
  redirectTo,
}: LoginFormProps) {
  const router = useRouter();
  const { login } = useAuth();

  const [role, setRole] =
    useState<UserRole>(initialRole);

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

      const safeRedirect =
        redirectTo &&
        !redirectTo.includes("\\") &&
        !/[\u0000-\u001f]/.test(redirectTo) &&
        (
          redirectTo === dashboardPath ||
          redirectTo.startsWith(`${dashboardPath}/`)
        )
          ? redirectTo
          : dashboardPath;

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
        <h1 className="text-3xl font-bold text-slate-900">
          Welcome back
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Sign in to your D5 Connect account.
        </p>
      </div>

      {/* Role selection */}

      <div className="mb-6">
        <label className="mb-3 block text-sm font-medium text-slate-700">
          Sign in as
        </label>

        <div className="grid grid-cols-3 gap-3">
          {roles.map((item) => {
            const Icon = item.icon;
            const selected = role === item.value;

            return (
              <button
                key={item.value}
                type="button"
                disabled={loading}
                aria-pressed={selected}
                onClick={() => {
                  setRole(item.value);
                  setError("");
                }}
                className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition-all ${
                  selected
                    ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-500 hover:border-emerald-300"
                }`}
              >
                <Icon className="h-5 w-5" />

                {item.label}
              </button>
            );
          })}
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