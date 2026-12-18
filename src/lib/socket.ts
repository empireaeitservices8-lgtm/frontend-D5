"use client";

import { io, type Socket } from "socket.io-client";
import { apiRequest } from "./api";

export type SocketConnectionState =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";

let sharedSocket: Socket | null = null;
let currentState: SocketConnectionState = "disconnected";
const stateListeners = new Set<(state: SocketConnectionState) => void>();

function setConnectionState(next: SocketConnectionState) {
  currentState = next;
  for (const listener of stateListeners) {
    listener(next);
  }
}

export function resolveSocketOrigin(): string {
  const explicit = process.env.NEXT_PUBLIC_SOCKET_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const publicApi = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (publicApi && /^https?:\/\//i.test(publicApi)) {
    return new URL(publicApi).origin;
  }

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:5007";
    }
  }

  return process.env.NODE_ENV === "production"
    ? "https://backend-d5.onrender.com"
    : "http://127.0.0.1:5007";
}

async function fetchSocketToken(): Promise<string> {
  const res = await apiRequest<{ token: string }>("/auth/socket-token");
  return res.data.token;
}

export function getOrCreateRealtimeSocket(): Socket {
  if (sharedSocket) {
    if (!sharedSocket.connected) {
      sharedSocket.connect();
    }
    return sharedSocket;
  }

  const origin = resolveSocketOrigin();
  setConnectionState("connecting");

  const socket = io(origin, {
    path: "/socket.io",
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
    timeout: 15000,
    auth: (cb) => {
      fetchSocketToken()
        .then((token) => cb({ token }))
        .catch(() => cb({}));
    },
  });

  socket.on("connect", () => setConnectionState("connected"));
  socket.on("disconnect", () => setConnectionState("disconnected"));
  socket.io.on("reconnect_attempt", () => setConnectionState("reconnecting"));
  socket.io.on("reconnect_failed", () => setConnectionState("disconnected"));
  socket.on("connect_error", () => setConnectionState("reconnecting"));

  sharedSocket = socket;
  return socket;
}

export function subscribeSocketState(
  listener: (state: SocketConnectionState) => void
): () => void {
  stateListeners.add(listener);
  listener(currentState);
  return () => {
    stateListeners.delete(listener);
  };
}

export function disconnectRealtimeSocket(): void {
  if (sharedSocket) {
    sharedSocket.removeAllListeners();
    sharedSocket.disconnect();
    sharedSocket = null;
  }
  setConnectionState("disconnected");
}

