"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  X,
  CalendarDays,
  MapPin,
  Clock3,
  Award,
  CheckCircle2,
  AlertCircle,
  Info,
  Loader2,
} from "lucide-react";

import type { HealthcareEvent } from "@/types/event";

interface EventRegistrationModalProps {
  event: HealthcareEvent;
  onClose: () => void;
  onRegister: (eventId: string) => Promise<void>;
}

export default function EventRegistrationModal({
  event,
  onClose,
  onRegister,
}: EventRegistrationModalProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const submittingRef = useRef(false);

  const [confirmed, setConfirmed] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const isPaid = event.price > 0;

  const formattedPrice =
    event.price === 0
      ? "Free"
      : new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: event.currency,
        }).format(event.price);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => dialog?.close();
  }, []);

  function handleClose() {
    if (!submittingRef.current) {
      onClose();
    }
  }

  async function handleSubmit(
    eventForm: FormEvent
  ) {
    eventForm.preventDefault();

    if (submittingRef.current) return;

    setError("");

    if (isPaid) {
      setError(
        "Payment integration is not available yet."
      );
      return;
    }

    if (!confirmed) {
      setError(
        "Please confirm your registration."
      );
      return;
    }

    submittingRef.current = true;

    try {
      setSubmitting(true);

      await onRegister(event.id);

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to register for this event."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="event-registration-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50"
    >

      <header className="flex items-center justify-between border-b border-slate-100 p-6">

        <div>

          <h2
            id="event-registration-title"
            className="text-xl font-semibold text-brand-dark"
          >
            Event Registration
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Review the event information before registering.
          </p>

        </div>

        <button
          type="button"
          aria-label="Close registration"
          disabled={submitting}
          onClick={handleClose}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={23} />
        </button>

      </header>

      <form onSubmit={handleSubmit}>

        <div className="space-y-5 p-6">

          <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">

            <p className="text-xs font-semibold text-brand-secondary">
              {event.category}
            </p>

            <h3 className="mt-2 text-lg font-semibold text-brand-dark">
              {event.title}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Organized by {event.organizer}
            </p>

            <div className="mt-5 space-y-3 text-sm text-slate-600">

              <p className="flex items-center gap-2">

                <CalendarDays size={17} />

                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "long",
                  timeZone: "Asia/Kolkata",
                }).format(new Date(event.startDate))}

              </p>

              <p className="flex items-center gap-2">
                <Clock3 size={17} />
                {event.duration}
              </p>

              <p className="flex items-center gap-2">
                <MapPin size={17} />
                {event.location} · {event.mode}
              </p>

              {event.certificateProvided && (
                <p className="flex items-center gap-2">
                  <Award size={17} />
                  Certificate subject to completion
                </p>
              )}

            </div>

          </section>

          <section className="rounded-xl border border-slate-200 p-5">

            <h3 className="text-sm font-semibold text-brand-dark">
              Registration Summary
            </h3>

            <div className="mt-4 flex justify-between text-sm text-slate-600">
              <span>Registration Fee</span>
              <span>{formattedPrice}</span>
            </div>

            <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 font-semibold text-brand-dark">
              <span>Event Fee</span>
              <span>{formattedPrice}</span>
            </div>

          </section>

          <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-xs leading-6 text-blue-700">

            <Info size={19} className="mt-1 shrink-0" />

            {isPaid
              ? "Online payment will be enabled after payment gateway integration. No payment will be collected now."
              : "This is a demonstration registration. No actual event booking or confirmation email will be generated."}

          </div>

          {!isPaid && (
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">

              <input
                type="checkbox"
                checked={confirmed}
                disabled={submitting}
                onChange={(event) =>
                  setConfirmed(event.target.checked)
                }
                className="mt-1 h-4 w-4 shrink-0 accent-emerald-700"
              />

              <span className="text-sm leading-6 text-slate-600">
                I confirm that I would like to register
                for this event.
              </span>

            </label>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={19} className="shrink-0" />
              {error}
            </div>
          )}

        </div>

        <footer className="flex justify-end gap-3 border-t border-slate-100 p-6">

          <button
            type="button"
            disabled={submitting}
            onClick={handleClose}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
          >
            Close
          </button>

          <button
            type="submit"
            disabled={isPaid || submitting || !confirmed}
            className="flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >

            {submitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <CheckCircle2 size={18} />
            )}

            {isPaid
              ? "Payment Coming Soon"
              : submitting
                ? "Registering..."
                : "Confirm Registration"}

          </button>

        </footer>

      </form>

    </dialog>
  );
}