
import type { Professional } from "@/types/professional";

export type ConnectionStatus =
  | "NONE"
  | "REQUEST_SENT"
  | "REQUEST_RECEIVED"
  | "CONNECTED";

export type ConnectionRequestStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DECLINED"
  | "CANCELLED";

export interface NetworkProfessional extends Professional {
  userId?: string;
  connectionStatus: ConnectionStatus;
  connectionId?: string;
}

export interface ConnectionRequest {
  id: string;
  professionalId: string;
  direction: "INCOMING" | "OUTGOING";
  status: ConnectionRequestStatus;
  message?: string;
  createdAt: string;
  updatedAt: string;
  professional?: Partial<NetworkProfessional> & {
    id: string;
    fullName: string;
  };
}

export interface SendConnectionPayload {
  professionalId: string;
  message?: string;
}

export interface RespondConnectionPayload {
  status: "ACCEPTED" | "DECLINED";
}

export interface NetworkSummary {
  totalConnections: number;
  incomingRequests: number;
  outgoingRequests: number;
}

export type NetworkTab =
  | "FEED"
  | "CONNECTIONS"
  | "REQUESTS"
  | "DISCOVER"
  | "GROUPS"
  | "RECEIVED"
  | "SENT";

export type NetworkFeedScope = "CONNECTIONS" | "ALL";
export type NetworkContentStatus = "PUBLISHED" | "HIDDEN" | "REMOVED";
export type NetworkReportTargetType = "POST" | "COMMENT";
export type NetworkReportReason =
  | "SPAM"
  | "HARASSMENT"
  | "INAPPROPRIATE_CONTENT"
  | "SCAM_OR_FRAUD"
  | "IMPERSONATION"
  | "OTHER";

export interface NetworkSuggestion extends NetworkProfessional {
  mutualConnections: number;
  suggestionReasons: string[];
}

export interface NetworkPostAuthor {
  id: string;
  userId?: string;
  fullName: string;
  profileImage?: string;
  designation: string;
  specialty?: string;
  isVerified: boolean;
}

export interface NetworkPostGroupRef {
  id: string;
  slug: string;
  name: string;
  specialty: string;
}

export interface NetworkSharedPostPreview {
  id: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  authorName: string;
  authorDesignation: string;
  authorVerified: boolean;
}

export interface NetworkCommentDto {
  id: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  isOwnComment: boolean;
  author: NetworkPostAuthor;
}

export interface NetworkPostDto {
  id: string;
  content: string;
  imageUrl?: string;
  group?: NetworkPostGroupRef;
  sharedFrom?: NetworkSharedPostPreview;
  author: NetworkPostAuthor;
  isOwnPost: boolean;
  isLikedByMe: boolean;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  commentsPreview: NetworkCommentDto[];
  createdAt: string;
  updatedAt: string;
}

export interface NetworkFeedResponse {
  items: NetworkPostDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  feedPolicy?: NetworkFeedScope;
}

export interface NetworkGroupDto {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  description: string | null;
  isActive: boolean;
  isJoined: boolean;
  memberCount: number;
  postCount: number;
}

export interface NetworkGroupMemberDto {
  id: string;
  fullName: string;
  profileImage?: string;
  designation: string;
  specialty: string;
  isVerified: boolean;
  joinedAt: string;
}

export interface NetworkGroupDetailsDto extends NetworkGroupDto {
  members: NetworkGroupMemberDto[];
}
