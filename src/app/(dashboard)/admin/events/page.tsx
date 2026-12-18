"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CalendarClock, Plus, CheckCircle2, AlertCircle } from "lucide-react";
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
        <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
          <CalendarClock size={18} className="text-brand-secondary" />
          All Events ({events.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {events.map((ev) => {
            const id = String(ev.id);
            const evStatus = String(ev.status);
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
                    {new Date(String(ev.startDate)).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                    {evStatus}
                  </span>
                  {evStatus !== "PUBLISHED" && (
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(id, "PUBLISHED")}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      Publish
                    </button>
                  )}
                  {evStatus === "PUBLISHED" && (
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(id, "DRAFT")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      Unpublish
                    </button>
                  )}
                  {evStatus !== "CANCELLED" && (
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(id, "CANCELLED")}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

