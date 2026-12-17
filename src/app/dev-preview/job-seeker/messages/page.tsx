import MessagesDashboard from "@/components/dashboard/job-seeker/messages/MessagesDashboard";

interface MessagesPreviewPageProps {
  searchParams: Promise<{
    conversation?: string | string[];
  }>;
}

export default async function MessagesPreviewPage({
  searchParams,
}: MessagesPreviewPageProps) {
  const params = await searchParams;

  const conversationId =
    typeof params.conversation === "string"
      ? params.conversation
      : undefined;

  return (
    <MessagesDashboard
      key={conversationId || "messages"}
      preview
      initialConversationId={conversationId}
    />
  );
}