"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  AlertCircle,
  Bell,
  Users,
  Archive,
  Star,
} from "lucide-react";
import { adminService } from "@/services/adminService";

function getLocalDateTimeMin() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
}

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState("D5 Connect Medical Education");
  const [category, setCategory] = useState("CONFERENCE");
  const [mode, setMode] = useState("ONLINE");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("Online / Live Stream");
  const [meetingLink, setMeetingLink] = useState("");
  const [duration, setDuration] = useState("3 Hours");
  const [price, setPrice] = useState("0");
  const [capacity, setCapacity] = useState("100");
  const [certificateProvided, setCertificateProvided] = useState(true);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("PUBLISHED");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [registrantsModal, setRegistrantsModal] = useState<{
    eventId: string;
    title: string;
    items: Array<Record<string, unknown>>;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      const data = await adminService.listEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load events.");
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadEvents(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const parsedStart = new Date(startDate);
    if (!startDate || Number.isNaN(parsedStart.getTime())) {
      setError("Please enter a valid event start date and time.");
      return;
    }
    if (parsedStart.getTime() <= Date.now()) {
      setError("Event start date and time must be in the future.");
      return;
    }
    let endDateIso: string | null = null;
    if (endDate) {
      const parsedEnd = new Date(endDate);
      if (Number.isNaN(parsedEnd.getTime())) {
        setError("Please enter a valid event end date and time.");
        return;
      }
      if (parsedEnd.getTime() <= parsedStart.getTime()) {
        setError("Event end date and time must be later than the start time.");
        return;
      }
      endDateIso = parsedEnd.toISOString();
    }

    try {
      await adminService.createEvent({
        title: title.trim(),
        organizer: organizer.trim(),
        category,
        mode,
        status,
        startDate: parsedStart.toISOString(),
        endDate: endDateIso,
        location: location.trim(),
        meetingLink: meetingLink.trim() || null,
        duration: duration.trim(),
        price: Number(price) || 0,
        currency: "INR",
        capacity: capacity ? Number(capacity) : null,
        certificateProvided,
        description: description.trim(),
      });
      setTitle("");
      setStartDate("");
      setEndDate("");
      setDescription("");
      await loadEvents();
      setMessage("Event created successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create event.");
    }
  }

  async function handleToggleStatus(id: string, nextStatus: string) {
    try {
      await adminService.updateEvent(id, { status: nextStatus });
      await loadEvents();
      setMessage(`Event status changed to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update event.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Events Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create, publish, unpublish, or cancel healthcare conferences,
          workshops, and webinars.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
          <Plus size={18} className="text-brand-secondary" />
          Create Healthcare Event
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              Event Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Organizer *
            </label>
            <input
              required
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option value="CONFERENCE">Conference</option>
              <option value="WORKSHOP">Workshop</option>
              <option value="WEBINAR">Webinar</option>
              <option value="JOB_FAIR">Job Fair</option>
              <option value="HEALTH_FAIR">Health Fair</option>
              <option value="SHORT_COURSE">Short Course</option>
              <option value="COURSE">Course</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className={inputClass}
            >
              <option value="ONLINE">Online</option>
              <option value="OFFLINE">Offline</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Start Date & Time *
            </label>
            <input
              required
              type="datetime-local"
              min={getLocalDateTimeMin()}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              End Date & Time (Optional)
            </label>
            <input
              type="datetime-local"
              min={startDate || getLocalDateTimeMin()}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Location / Venue *
            </label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Meeting Link (if online)
            </label>
            <input
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-slate-600">
                Duration
              </label>
              <input
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                Price (INR)
              </label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                Capacity
              </label>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              Description * (min 10 characters)
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-2 pt-5">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputClass}
            >
              <option value="PUBLISHED">Publish Immediately</option>
              <option value="DRAFT">Save as Draft</option>
            </select>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={certificateProvided}
                onChange={(e) => setCertificateProvided(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              Provide Certificate
            </label>
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          Create Event
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
            <CalendarClock size={18} className="text-brand-secondary" />
            All Events ({events.length}) ·{" "}
            <span className="text-xs font-normal text-slate-500">
              Pending Approval:{" "}
              {events.filter((e) => e.status === "PENDING_APPROVAL").length}
            </span>
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING_APPROVAL">Pending Approval</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <button
              type="button"
              onClick={() =>
                void adminService
                  .sendUpcomingEventReminders()
                  .then((res) =>
                    setMessage(
                      `Processed ${res.eventsScanned} upcoming event(s); sent ${res.remindersSent} reminder(s).`
                    )
                  )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"
            >
              <Bell size={13} />
              Send 24h Reminders
            </button>
          </div>
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {events
            .filter((e) => statusFilter === "ALL" || e.status === statusFilter)
            .map((ev) => {
            const id = String(ev.id);
            const evStatus = String(ev.status);
            const featured = Boolean(ev.isFeatured);
            return (
              <div
                key={id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-brand-dark">
                    {String(ev.title)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {String(ev.category)} · {String(ev.mode)} ·{" "}
                    {String(ev.location)} ·{" "}
                    {new Date(String(ev.startDate)).toLocaleString("en-IN")} ·{" "}
                    {Number(ev.registrationsCount || 0)} participants
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                    {evStatus}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void adminService
                        .updateEvent(id, { isFeatured: !featured })
                        .then(loadEvents)
                    }
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      featured
                        ? "bg-blue-100 text-blue-800"
                        : "border border-slate-200 text-slate-500"
                    }`}
                  >
                    <Star size={12} />
                    {featured ? "Featured" : "Feature"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void adminService.listEventRegistrations(id).then((items) =>
                        setRegistrantsModal({
                          eventId: id,
                          title: String(ev.title),
                          items,
                        })
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    <Users size={12} />
                    Registrants
                  </button>
                  {(evStatus === "PENDING_APPROVAL" || evStatus === "DRAFT" || evStatus === "REJECTED") && (
                    <button
                      type="button"
                      onClick={() =>
                        void adminService
                          .approveEvent(id)
                          .then(() => {
                            setMessage("Event approved and published.");
                            return loadEvents();
                          })
                          .catch((err) =>
                            setError(err instanceof Error ? err.message : "Failed")
                          )
                      }
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      Approve
                    </button>
                  )}
                  {evStatus === "PENDING_APPROVAL" && (
                    <button
                      type="button"
                      onClick={() => {
                        const r = window.prompt("Rejection reason (min 5 characters):");
                        if (r) {
                          void adminService
                            .rejectEvent(id, r)
                            .then(() => {
                              setMessage("Event rejected.");
                              return loadEvents();
                            })
                            .catch((err) =>
                              setError(err instanceof Error ? err.message : "Failed")
                            );
                        }
                      }}
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                    >
                      Reject
                    </button>
                  )}
                  {evStatus !== "CANCELLED" && evStatus !== "ARCHIVED" && (
                    <button
                      type="button"
                      onClick={() =>
                        void adminService
                          .cancelEvent(id, "Cancelled by administration")
                          .then(() => {
                            setMessage("Event cancelled and attendees notified.");
                            return loadEvents();
                          })
                      }
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600"
                    >
                      Cancel
                    </button>
                  )}
                  {evStatus !== "ARCHIVED" && (
                    <button
                      type="button"
                      onClick={() =>
                        void adminService.archiveEvent(id).then(loadEvents)
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      <Archive size={12} />
                      Archive
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {registrantsModal && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-brand-dark">
              Participants — {registrantsModal.title}
            </h3>
            <button
              type="button"
              onClick={() => setRegistrantsModal(null)}
              className="text-xs font-semibold text-slate-500 hover:underline"
            >
              Close
            </button>
          </div>
          {registrantsModal.items.length === 0 ? (
            <p className="text-xs text-slate-500">No registrations recorded.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {registrantsModal.items.map((reg) => {
                const rUser = (reg.user as Record<string, unknown>) || {};
                const rId = String(reg.id);
                const rStatus = String(reg.status);
                return (
                  <div key={rId} className="flex items-center justify-between py-2.5">
                    <span>
                      <strong>{String(rUser.fullName || "Participant")}</strong> (
                      {String(rUser.email || "")}) · Status: <strong>{rStatus}</strong>
                    </span>
                    {rStatus === "REGISTERED" && (
                      <button
                        type="button"
                        onClick={() =>
                          void adminService
                            .markEventRegistrationAttended(
                              registrantsModal.eventId,
                              rId
                            )
                            .then(() =>
                              adminService.listEventRegistrations(
                                registrantsModal.eventId
                              )
                            )
                            .then((items) =>
                              setRegistrantsModal({
                                ...registrantsModal,
                                items,
                              })
                            )
                        }
                        className="rounded-lg bg-emerald-50 px-3 py-1 font-semibold text-emerald-800"
                      >
                        Mark Attended & Issue Certificate
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

