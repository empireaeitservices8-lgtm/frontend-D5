"use client";

import EmployerApplicationsView from "@/components/dashboard/employer/EmployerApplicationsView";

export default function EmployerCandidatesPage() {
  return (
    <EmployerApplicationsView
      initialStatus="SHORTLISTED"
      heading="Candidate Management"
      subtitle="Focus on shortlisted, interviewing, and selected candidates across your job pipeline."
    />
  );
}

