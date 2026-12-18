export type ConversationType =
  | "EMPLOYER"
  | "PROFESSIONAL";

export type MessageSender =
  | "SELF"
  | "OTHER";

export interface ConversationParticipant {
  id: string;
  userId?: string;
  name: string;
  initials: string;
  designation: string;
  organization?: string;
  profileImage?: string;
  type: ConversationType;
  isVerified: boolean;
  isOnline?: boolean;
  lastSeenAt?: string;
}

export interface MessageAttachment {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  isImage: boolean;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: MessageSender;
  content: string;
  attachment?: MessageAttachment;
  createdAt: string;
  readAt?: string;
}

export type UserReportReason =
  | "SPAM"
  | "HARASSMENT"
  | "INAPPROPRIATE_CONTENT"
  | "SCAM_OR_FRAUD"
  | "IMPERSONATION"
  | "OTHER";

export interface Conversation {
  id: string;
  participant: ConversationParticipant;
  messages: ChatMessage[];
  unreadCount: number;
  isBlockedByMe?: boolean;
  hasBlockedMe?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessagePayload {
  conversationId: string;
  content: string;
  clientMessageId?: string;
  attachment?: File | null;
}

export interface CreateConversationPayload {
  participantId: string;
  type: ConversationType;
}

export interface MessageSummary {
  totalConversations: number;
  unreadConversations: number;
  unreadMessages: number;
}

export type ConversationFilter =
  | "ALL"
  | "UNREAD"
  | "EMPLOYER"
  | "PROFESSIONAL";

export const MAX_MESSAGE_LENGTH = 2000;