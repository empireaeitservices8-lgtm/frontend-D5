
import type { Metadata } from "next";

import ResumeManager from "@/components/dashboard/job-seeker/resume/ResumeManager";

export const metadata: Metadata = {
  title: "My Resume | D5 Connect",
  description: "Upload and manage your professional resumes.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResumePage() {
  return <ResumeManager />;
}
