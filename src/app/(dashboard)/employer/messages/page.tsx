"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MessagesDashboard from "@/components/dashboard/job-seeker/messages/MessagesDashboard";

function EmployerMessagesInner() {
  const searchParams = useSearchParams();
  const initialConversationId = searchParams.get("conversation") || undefined;
  return (
    <MessagesDashboard
      scope="employer"
      initialConversationId={initialConversationId}
    />
  );
}

export default function EmployerMessagesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading messages...</div>}>
      <EmployerMessagesInner />
    </Suspense>
  );
}
