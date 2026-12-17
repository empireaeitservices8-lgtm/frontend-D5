
"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import {
  featuredProfessionals,
} from "@/constants/featuredProfessionals";

import type {
  ConnectionRequest,
  ConnectionStatus,
  NetworkProfessional,
  NetworkSummary,
  SendConnectionPayload,
} from "@/types/network";

interface DemoNetworkContextType {
  professionals: NetworkProfessional[];
  requests: ConnectionRequest[];
  summary: NetworkSummary;

  sendRequest: (
    payload: SendConnectionPayload
  ) => void;

  acceptRequest: (requestId: string) => void;

  declineRequest: (requestId: string) => void;

  cancelRequest: (requestId: string) => void;

  removeConnection: (connectionId: string) => void;
}

const DemoNetworkContext =
  createContext<DemoNetworkContextType | null>(null);

export function DemoNetworkProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [requests, setRequests] =
    useState<ConnectionRequest[]>([]);

  const professionals: NetworkProfessional[] =
    featuredProfessionals.map((professional) => {
      const request = requests.find(
        (item) =>
          item.professionalId === professional.id &&
          ["PENDING", "ACCEPTED"].includes(item.status)
      );

      let connectionStatus: ConnectionStatus = "NONE";

      if (request?.status === "ACCEPTED") {
        connectionStatus = "CONNECTED";
      } else if (request?.status === "PENDING") {
        connectionStatus =
          request.direction === "INCOMING"
            ? "REQUEST_RECEIVED"
            : "REQUEST_SENT";
      }

      return {
        ...professional,
        connectionStatus,
        connectionId: request?.id,
      };
    });

  const summary: NetworkSummary = {
    totalConnections: requests.filter(
      (item) => item.status === "ACCEPTED"
    ).length,

    incomingRequests: requests.filter(
      (item) =>
        item.direction === "INCOMING" &&
        item.status === "PENDING"
    ).length,

    outgoingRequests: requests.filter(
      (item) =>
        item.direction === "OUTGOING" &&
        item.status === "PENDING"
    ).length,
  };

  function sendRequest(
    payload: SendConnectionPayload
  ) {
    const professional = featuredProfessionals.find(
      (item) => item.id === payload.professionalId
    );

    if (!professional) {
      throw new Error("Professional not found.");
    }

    if (
      payload.message &&
      payload.message.trim().length > 300
    ) {
      throw new Error(
        "Connection message must not exceed 300 characters."
      );
    }

    const alreadyExists = requests.some(
      (item) =>
        item.professionalId === payload.professionalId &&
        ["PENDING", "ACCEPTED"].includes(item.status)
    );

    if (alreadyExists) {
      throw new Error(
        "A connection or pending request already exists."
      );
    }

    const now = new Date().toISOString();

    const request: ConnectionRequest = {
      id: crypto.randomUUID(),
      professionalId: payload.professionalId,
      direction: "OUTGOING",
      status: "PENDING",
      message: payload.message?.trim(),
      createdAt: now,
      updatedAt: now,
    };

    setRequests((previous) => {
      const duplicate = previous.some(
        (item) =>
          item.professionalId === payload.professionalId &&
          ["PENDING", "ACCEPTED"].includes(item.status)
      );

      return duplicate
        ? previous
        : [request, ...previous];
    });
  }

  function updateRequest(
    requestId: string,
    direction: "INCOMING" | "OUTGOING",
    status: "ACCEPTED" | "DECLINED" | "CANCELLED"
  ) {
    const request = requests.find(
      (item) => item.id === requestId
    );

    if (
      !request ||
      request.direction !== direction ||
      request.status !== "PENDING"
    ) {
      throw new Error(
        "This connection request is no longer available."
      );
    }

    const now = new Date().toISOString();

    setRequests((previous) =>
      previous.map((item) =>
        item.id === requestId &&
        item.direction === direction &&
        item.status === "PENDING"
          ? {
              ...item,
              status,
              updatedAt: now,
            }
          : item
      )
    );
  }

  function acceptRequest(requestId: string) {
    updateRequest(
      requestId,
      "INCOMING",
      "ACCEPTED"
    );
  }

  function declineRequest(requestId: string) {
    updateRequest(
      requestId,
      "INCOMING",
      "DECLINED"
    );
  }

  function cancelRequest(requestId: string) {
    updateRequest(
      requestId,
      "OUTGOING",
      "CANCELLED"
    );
  }

  function removeConnection(connectionId: string) {
    const connection = requests.find(
      (item) =>
        item.id === connectionId &&
        item.status === "ACCEPTED"
    );

    if (!connection) {
      throw new Error("Connection not found.");
    }

    setRequests((previous) =>
      previous.filter(
        (item) =>
          item.id !== connectionId ||
          item.status !== "ACCEPTED"
      )
    );
  }

  return (
    <DemoNetworkContext.Provider
      value={{
        professionals,
        requests,
        summary,
        sendRequest,
        acceptRequest,
        declineRequest,
        cancelRequest,
        removeConnection,
      }}
    >
      {children}
    </DemoNetworkContext.Provider>
  );
}

export function useDemoNetwork() {
  const context = useContext(DemoNetworkContext);

  if (!context) {
    throw new Error(
      "useDemoNetwork must be used inside DemoNetworkProvider."
    );
  }

  return context;
}
