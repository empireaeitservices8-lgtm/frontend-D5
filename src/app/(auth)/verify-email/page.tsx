"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, LoaderCircle, ArrowRight } from "lucide-react";
import { authService } from "@/services/authService";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Verifying your email address..." : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    const verify = async () => {
      try {
        await authService.verifyEmail(token);
        if (active) {
          setStatus("success");
          setMessage("Your email address has been verified successfully.");
        }
      } catch (err) {
        if (active) {
          setStatus("error");
          setMessage(
            err instanceof Error
              ? err.message
              : "Email verification link is invalid or expired."
          );
        }
      }
    };

    void verify();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-brand-primary">
        {status === "loading" && (
          <LoaderCircle size={30} className="animate-spin text-brand-secondary" />
        )}
        {status === "success" && (
          <CheckCircle2 size={32} className="text-emerald-600" />
        )}
        {status === "error" && (
          <AlertCircle size={32} className="text-red-600" />
        )}
      </div>

      <h1 className="mt-6 text-3xl font-semibold text-brand-dark">
        {status === "loading"
          ? "Verifying Email"
          : status === "success"
            ? "Email Verified"
            : "Verification Failed"}
      </h1>

      <p className="mt-3 text-sm leading-6 text-slate-500">{message}</p>

      <Link
        href="/login"
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-secondary"
      >
        Continue to Login
        <ArrowRight size={17} />
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading...</p>}>
      <VerifyEmailContent />
    </Suspense>
  );
}

