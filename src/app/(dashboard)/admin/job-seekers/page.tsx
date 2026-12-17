"use client";

import AdminUsersView from "@/components/dashboard/admin/AdminUsersView";

export default function AdminJobSeekersPage() {
  return (
    <AdminUsersView
      role="JOB_SEEKER"
      title="Job Seekers"
      subtitle="Manage healthcare professional accounts, verification standing, and access."
    />
  );
}

