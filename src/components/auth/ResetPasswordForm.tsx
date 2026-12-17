
"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  LockKeyhole,
  CheckCircle2,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

import AuthInput from "./AuthInput";
import { authService } from "@/services/authService";

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("Invalid password reset link.");
      return;
    }

    if (password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(token, password);
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reset your password."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div>
        <h1 className="text-3xl font-semibold text-brand-dark">
          Invalid reset link.
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-500">
          Please request a new password reset link.
        </p>

        <Link
          href="/forgot-password"
          className="mt-6 inline-flex rounded-xl bg-brand-primary px-6 py-4 text-sm font-semibold text-white"
        >
          Request New Link
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center">
        <CheckCircle2 size={60} className="mx-auto text-brand-secondary" />

        <h1 className="mt-6 text-3xl font-semibold text-brand-dark">
          Password updated.
        </h1>

        <p className="mt-4 text-sm text-slate-500">
          You can now sign in using your new password.
        </p>

        <Link
          href="/login"
          className="mt-7 block rounded-xl bg-brand-primary px-6 py-4 text-sm font-semibold text-white"
        >
          Continue to Login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-4xl font-semibold tracking-tight text-brand-dark">
        Reset your password.
      </h1>

      <p className="mt-4 text-sm leading-7 text-slate-500">
        Choose a new password to secure your account.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <AuthInput
          id="password"
          label="New Password"
          type="password"
          icon={LockKeyhole}
          placeholder="Minimum 12 characters"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={12}
          required
        />

        <AuthInput
          id="confirmPassword"
          label="Confirm Password"
          type="password"
          icon={LockKeyhole}
          placeholder="Repeat new password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-brand-primary px-6 py-4 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <>
              Reset Password
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
