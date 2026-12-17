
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
  | "DISCOVER"
  | "CONNECTIONS"
  | "RECEIVED"
  | "SENT";
