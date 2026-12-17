"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import EmployerApplicationsView from "@/components/dashboard/employer/EmployerApplicationsView";

function EmployerApplicationsInner() {
  const searchParams = useSearchParams();
  const initialJobId = searchParams.get("jobId") || "";
  return <EmployerApplicationsView initialJobId={initialJobId} />;
}

export default function EmployerApplicationsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading applications...</div>}>
      <EmployerApplicationsInner />
    </Suspense>
  );
}
