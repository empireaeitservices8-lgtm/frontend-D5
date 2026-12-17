import type { Metadata } from "next";

import MessagesDashboard from "@/components/dashboard/job-seeker/messages/MessagesDashboard";

export const metadata: Metadata = {
  title: "Messages | D5 Connect",

  description:
    "Communicate with healthcare recruiters and professional connections.",

  robots: {
    index: false,
    follow: false,
  },
};

interface MessagesPageProps {
  searchParams: Promise<{
    conversation?: string | string[];
  }>;
}

export default async function MessagesPage({
  searchParams,
}: MessagesPageProps) {
  const params = await searchParams;

  const conversationId =
    typeof params.conversation === "string"
      ? params.conversation
      : undefined;

  return (
    <MessagesDashboard
      key={conversationId || "messages"}
      initialConversationId={conversationId}
    />
  );
}