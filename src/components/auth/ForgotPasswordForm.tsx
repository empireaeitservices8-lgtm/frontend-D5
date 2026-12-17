
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import {
  Mail,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import AuthInput from "./AuthInput";
import { authService } from "@/services/authService";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await authService.forgotPassword(email.trim());
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process your request."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-brand-primary">
        {success ? <CheckCircle2 size={30} /> : <KeyRound size={30} />}
      </div>

      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-brand-dark">
        {success ? "Check your email." : "Forgot password?"}
      </h1>

      <p className="mt-4 text-sm leading-7 text-slate-500">
        {success
          ? "If an account exists with this email address, password reset instructions will be sent to you."
          : "Enter your registered email address to request a secure password reset link."}
      </p>

      {!success && (
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <AuthInput
            id="email"
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
                Send Reset Link
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      )}

      <Link
        href="/login"
        className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
      >
        <ArrowLeft size={17} />
        Back to Login
      </Link>
    </div>
  );
}
