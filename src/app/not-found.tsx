import Link from "next/link";
import { SearchX, ArrowLeft, BriefcaseBusiness } from "lucide-react";

export default function GlobalNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">
          <SearchX size={38} strokeWidth={1.6} />
        </div>

        <h1 className="mt-6 text-3xl font-bold text-slate-900">
          Page Not Found
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-secondary"
          >
            <ArrowLeft size={17} />
            Go to Home
          </Link>

          <Link
            href="/jobs"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 px-5 py-3 text-sm font-semibold text-brand-primary hover:bg-emerald-50"
          >
            <BriefcaseBusiness size={17} />
            Browse Jobs
          </Link>
        </div>
      </div>
    </main>
  );
}

