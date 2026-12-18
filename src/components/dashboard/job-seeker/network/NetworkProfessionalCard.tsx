"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import {
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  UserPlus,
  UserCheck,
  Clock3,
  MessageCircle,
  UserMinus,
  X,
  Check,
} from "lucide-react";

import { messageService } from "@/services/messageService";

import type { NetworkProfessional } from "@/types/network";

export type NetworkAction =
  | "CONNECT"
  | "ACCEPT"
  | "DECLINE"
  | "CANCEL"
  | "REMOVE";

interface NetworkProfessionalCardProps {
  professional: NetworkProfessional;
  onAction: (
    professional: NetworkProfessional,
    action: NetworkAction
  ) => void;
}

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-xs font-semibold text-white hover:bg-brand-secondary";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50";

export default function NetworkProfessionalCard({
  professional,
  onAction,
}: NetworkProfessionalCardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [startingChat, setStartingChat] = useState(false);

  const [messageError, setMessageError] =
    useState("");

  // Start or open an existing conversation

  async function handleMessage() {
    if (startingChat) return;
    setMessageError("");
    setStartingChat(true);

    try {
      const convRes =
        await messageService.createConversation({
          participantId: professional.userId || professional.id,
          type: "PROFESSIONAL",
        });

      const basePath = pathname.startsWith(
        "/dev-preview/"
      )
        ? "/dev-preview/job-seeker"
        : "/job-seeker";

      router.push(
        `${basePath}/messages?conversation=${encodeURIComponent(
          convRes.data.id
        )}`
      );
    } catch (err) {
      setMessageError(
        err instanceof Error
          ? err.message
          : "Unable to start conversation."
      );
    } finally {
      setStartingChat(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md">

      {/* Cover Background */}

      <div className="h-20 bg-gradient-to-r from-emerald-100 to-teal-50" />

      <div className="relative px-5 pb-5">

        {/* Profile Avatar and Connection Status */}

        <div className="-mt-9 flex items-end justify-between">

          {professional.profileImage ? (
            <img
              src={professional.profileImage}
              alt={professional.fullName}
              className="h-18 w-18 rounded-full border-4 border-white object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-18 w-18 items-center justify-center rounded-full border-4 border-white bg-emerald-100 text-xl font-semibold text-brand-primary shadow-sm">
              {professional.initials}
            </div>
          )}

          {professional.connectionStatus === "CONNECTED" && (
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
              <UserCheck size={14} />
              Connected
            </span>
          )}

          {professional.connectionStatus === "REQUEST_SENT" && (
            <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
              <Clock3 size={14} />
              Pending
            </span>
          )}

        </div>

        {/* Professional Information */}

        <div className="mt-4 flex items-center gap-2">

          <Link
            href={`/professionals/${professional.id}`}
            className="font-semibold text-brand-dark hover:text-brand-secondary"
          >
            {professional.fullName}
          </Link>

          {professional.isVerified && (
            <BadgeCheck
              size={19}
              className="shrink-0 text-emerald-600"
              aria-label="Verified professional"
            />
          )}

        </div>

        <p className="mt-1 text-sm text-slate-600">
          {professional.designation}
        </p>

        <p className="mt-2 text-xs font-medium text-brand-secondary">
          {professional.specialty}
        </p>

        {/* Location and Experience */}

        <div className="mt-4 space-y-2 text-xs text-slate-500">

          <p className="flex items-center gap-2">
            <MapPin size={15} />
            {professional.location}
          </p>

          <p className="flex items-center gap-2">
            <BriefcaseBusiness size={15} />
            {professional.experienceYears} years experience
          </p>

        </div>

        {/* Professional Skills */}

        <div className="mt-4 flex min-h-14 flex-wrap content-start gap-2">

          {professional.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600"
            >
              {skill}
            </span>
          ))}

        </div>

        {/* Connection Actions */}

        <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">

          {/* Send Connection Request */}

          {professional.connectionStatus === "NONE" && (
            <button
              type="button"
              onClick={() => {
                setMessageError("");
                onAction(professional, "CONNECT");
              }}
              className={`${primaryButton} w-full`}
            >
              <UserPlus size={17} />
              Connect
            </button>
          )}

          {/* Cancel Sent Request */}

          {professional.connectionStatus === "REQUEST_SENT" && (
            <button
              type="button"
              onClick={() => {
                setMessageError("");
                onAction(professional, "CANCEL");
              }}
              className={`${secondaryButton} w-full`}
            >
              <X size={17} />
              Cancel Request
            </button>
          )}

          {/* Accept or Decline Incoming Request */}

          {professional.connectionStatus === "REQUEST_RECEIVED" && (
            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => {
                  setMessageError("");
                  onAction(professional, "ACCEPT");
                }}
                className={primaryButton}
              >
                <Check size={16} />
                Accept
              </button>

              <button
                type="button"
                onClick={() => {
                  setMessageError("");
                  onAction(professional, "DECLINE");
                }}
                className={secondaryButton}
              >
                <X size={16} />
                Decline
              </button>

            </div>
          )}

          {/* Connected Professional Actions */}

          {professional.connectionStatus === "CONNECTED" && (
            <div className="grid grid-cols-2 gap-3">

              {/* Enabled Message Button */}

              <button
                type="button"
                disabled={startingChat}
                onClick={handleMessage}
                title={`Message ${professional.fullName}`}
                className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <MessageCircle size={16} />
                Message
              </button>

              {/* Remove Connection */}

              <button
                type="button"
                onClick={() => {
                  setMessageError("");
                  onAction(professional, "REMOVE");
                }}
                className={secondaryButton}
              >
                <UserMinus size={16} />
                Remove
              </button>

            </div>
          )}

          {/* Messaging Error */}

          {messageError && (
            <p
              role="alert"
              className="rounded-lg border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-700"
            >
              {messageError}
            </p>
          )}

          {/* View Professional Profile */}

          <Link
            href={`/professionals/${professional.id}`}
            className={`${secondaryButton} w-full`}
          >
            View Profile
          </Link>

        </div>

      </div>

    </article>
  );
}