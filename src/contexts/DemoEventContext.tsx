"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { featuredEvents } from "@/constants/featuredEvents";

import type {
  EventRegistration,
  RegisterEventPayload,
} from "@/types/eventRegistration";

interface DemoEventContextType {
  registrations: EventRegistration[];

  registerForEvent: (
    payload: RegisterEventPayload
  ) => void;

  cancelRegistration: (
    registrationId: string
  ) => void;
}

const DemoEventContext =
  createContext<DemoEventContextType | null>(null);

export function DemoEventProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [registrations, setRegistrations] =
    useState<EventRegistration[]>([]);

  function registerForEvent(
    payload: RegisterEventPayload
  ) {
    const event = featuredEvents.find(
      (item) => item.id === payload.eventId
    );

    if (!event) {
      throw new Error("Event not found.");
    }

    if (!event.registrationOpen) {
      throw new Error(
        "Registration for this event is closed."
      );
    }

    if (
      new Date(event.startDate).getTime() <= Date.now()
    ) {
      throw new Error(
        "This event has already started."
      );
    }

    if (event.price > 0) {
      throw new Error(
        "Paid registration requires payment integration."
      );
    }

    const existing = registrations.some(
      (item) =>
        item.eventId === event.id &&
        item.status !== "CANCELLED"
    );

    if (existing) {
      throw new Error(
        "You have already registered for this event."
      );
    }

    const now = new Date().toISOString();

    const registration: EventRegistration = {
      id: crypto.randomUUID(),
      eventId: event.id,
      status: "REGISTERED",
      registeredAt: now,
      updatedAt: now,
      certificateStatus: event.certificateProvided
        ? "PENDING"
        : "NOT_APPLICABLE",
      amount: event.price,
      currency: event.currency,
    };

    setRegistrations((previous) => {
      const duplicate = previous.some(
        (item) =>
          item.eventId === event.id &&
          item.status !== "CANCELLED"
      );

      return duplicate
        ? previous
        : [registration, ...previous];
    });
  }

  function cancelRegistration(
    registrationId: string
  ) {
    const registration = registrations.find(
      (item) => item.id === registrationId
    );

    if (!registration) {
      throw new Error("Registration not found.");
    }

    if (registration.status !== "REGISTERED") {
      throw new Error(
        "This registration cannot be cancelled."
      );
    }

    const event = featuredEvents.find(
      (item) => item.id === registration.eventId
    );

    if (
      !event ||
      new Date(event.startDate).getTime() <= Date.now()
    ) {
      throw new Error(
        "Registration cannot be cancelled after the event starts."
      );
    }

    if (registration.amount > 0) {
      throw new Error(
        "Paid registration cancellation requires refund processing."
      );
    }

    const now = new Date().toISOString();

    setRegistrations((previous) =>
      previous.map((item) =>
        item.id === registrationId &&
        item.status === "REGISTERED"
          ? {
              ...item,
              status: "CANCELLED",
              updatedAt: now,
            }
          : item
      )
    );
  }

  return (
    <DemoEventContext.Provider
      value={{
        registrations,
        registerForEvent,
        cancelRegistration,
      }}
    >
      {children}
    </DemoEventContext.Provider>
  );
}

export function useDemoEvent() {
  const context = useContext(DemoEventContext);

  if (!context) {
    throw new Error(
      "useDemoEvent must be used inside DemoEventProvider."
    );
  }

  return context;
}