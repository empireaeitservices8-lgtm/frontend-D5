"use client";

import AdminUsersView from "@/components/dashboard/admin/AdminUsersView";

export default function AdminEmployersPage() {
  return (
    <AdminUsersView
      role="EMPLOYER"
      title="Employers"
      subtitle="Manage hospitals, clinics, and healthcare employer organizations."
    />
  );
}

