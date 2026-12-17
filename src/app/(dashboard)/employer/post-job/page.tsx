"use client";

import EmployerJobForm from "@/components/dashboard/employer/EmployerJobForm";

export default function EmployerPostJobPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Post a New Job
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create a draft or publish an open healthcare position immediately.
        </p>
      </div>
      <EmployerJobForm />
    </div>
  );
}

