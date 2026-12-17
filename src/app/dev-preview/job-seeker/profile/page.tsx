import { notFound } from "next/navigation";

import { AuthProvider } from "@/contexts/AuthContext";
import ProfileOverview from "@/components/dashboard/job-seeker/profile/ProfileOverview";

export default function ProfilePreviewPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <AuthProvider>
      <main className="min-h-screen bg-[#f6f8f7] p-5 sm:p-10">
        <div className="mx-auto max-w-7xl">
          <ProfileOverview />
        </div>
      </main>
    </AuthProvider>
  );
}