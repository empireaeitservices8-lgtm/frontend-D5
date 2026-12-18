"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  Plus,
  Send,
  Users,
  XCircle,
} from "lucide-react";

import {
  organizerEventService,
  type OrganizerCourseRecord,
  type OrganizerEventRecord,
} from "@/services/organizerEventService";

const EVENT_CATEGORIES = [
  { value: "CONFERENCE", label: "Conference" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "WEBINAR", label: "Webinar" },
  { value: "JOB_FAIR", label: "Job Fair" },
  { value: "HEALTH_FAIR", label: "Health Fair" },
  { value: "SHORT_COURSE", label: "Short Course" },
  { value: "COURSE", label: "Course Event" },
];

export default function EmployerEventsWorkspace() {
  const [events, setEvents] = useState<OrganizerEventRecord[]>([]);
  const [courses, setCourses] = useState<OrganizerCourseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"EVENTS" | "COURSES">("EVENTS");

  // Event form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("JOB_FAIR");
  const [mode, setMode] = useState("ONLINE");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [location, setLocation] = useState("Online / Live Stream");
  const [meetingLink, setMeetingLink] = useState("");
  const [duration, setDuration] = useState("3 Hours");
  const [capacity, setCapacity] = useState("100");
  const [price, setPrice] = useState("0");
  const [certificateProvided, setCertificateProvided] = useState(true);
  const [description, setDescription] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Course form state
  const [cTitle, setCTitle] = useState("");
  const [cCategory, setCCategory] = useState("Clinical Practice");
  const [cInstructor, setCInstructor] = useState("");
  const [cDuration, setCDuration] = useState("2 Weeks");
  const [cMode, setCMode] = useState("ONLINE");
  const [cPrice, setCPrice] = useState("0");
  const [cDescription, setCDescription] = useState("");

  // Registrants drawer
  const [selectedRegistrants, setSelectedRegistrants] = useState<{
    eventTitle: string;
    items: Array<{
      id: string;
      status: string;
      registeredAt: string;
      user: { id: string; fullName: string; email: string | null; role: string };
    }>;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [evRes, crRes] = await Promise.all([
        organizerEventService.listMyEvents(),
        organizerEventService.listMyCourses(),
      ]);
      setEvents(evRes.data);
      setCourses(crRes.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Only verified employer organizations can submit events or courses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(id);
  }, [loadData]);

  async function saveEvent(e: FormEvent, submitNow: boolean) {
    e.preventDefault();
    setError("");
    setFeedback("");

    const sDate = new Date(startDate);
    if (!startDate || Number.isNaN(sDate.getTime()) || sDate.getTime() <= Date.now()) {
      setError("Event start date and time must be in the future.");
      return;
    }
    if (endDate) {
      const eDate = new Date(endDate);
      if (Number.isNaN(eDate.getTime()) || eDate.getTime() <= sDate.getTime()) {
        setError("End date and time must be after start date and time.");
        return;
      }
    }
    if (deadline) {
      const dDate = new Date(deadline);
      if (
        Number.isNaN(dDate.getTime()) ||
        dDate.getTime() <= Date.now() ||
        dDate.getTime() > sDate.getTime()
      ) {
        setError("Registration deadline must be in the future and before or equal to start date.");
        return;
      }
    }
    const parsedCap = capacity ? Number(capacity) : null;
    if (parsedCap !== null && (!Number.isInteger(parsedCap) || parsedCap < 1)) {
      setError("Participant capacity must be at least 1.");
      return;
    }

    setSubmitting(true);
    try {
      await organizerEventService.createEvent({
        title: title.trim(),
        category,
        mode,
        startDate: sDate.toISOString(),
        endDate: endDate ? new Date(endDate).toISOString() : null,
        registrationDeadline: deadline ? new Date(deadline).toISOString() : null,
        location: location.trim(),
        meetingLink: meetingLink.trim() || null,
        duration: duration.trim(),
        capacity: parsedCap,
        price: Number(price) || 0,
        certificateProvided,
        description: description.trim(),
        submitNow,
        bannerImageFile: bannerFile,
      });
      setTitle("");
      setDescription("");
      setBannerFile(null);
      await loadData();
      setFeedback(
        submitNow
          ? "Event submitted for Admin approval."
          : "Event draft saved."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save event.");
    } finally {
      setSubmitting(false);
    }
  }

  async function saveCourse(e: FormEvent, submitNow: boolean) {
    e.preventDefault();
    setError("");
    setFeedback("");
    setSubmitting(true);
    try {
      await organizerEventService.createCourse({
        title: cTitle.trim(),
        category: cCategory.trim(),
        instructorName: cInstructor.trim(),
        duration: cDuration.trim(),
        mode: cMode,
        price: Number(cPrice) || 0,
        certificateProvided: true,
        description: cDescription.trim(),
        submitNow,
      });
      setCTitle("");
      setCInstructor("");
      setCDescription("");
      await loadData();
      setFeedback(
        submitNow ? "Course submitted for Admin approval." : "Course draft saved."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save course.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Host Healthcare Events & Courses
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Verified employer organizations can submit job fairs, workshops, webinars, conferences, and courses for Admin approval.
        </p>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
          <CheckCircle2 size={16} />
          {feedback}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      <div className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-2">
        <button
          type="button"
          onClick={() => setTab("EVENTS")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
            tab === "EVENTS"
              ? "bg-emerald-50 text-brand-primary"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <CalendarClock size={15} />
          Events ({events.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("COURSES")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
            tab === "COURSES"
              ? "bg-emerald-50 text-brand-primary"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <GraduationCap size={15} />
          Courses ({courses.length})
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
          <Loader2 size={18} className="mr-2 animate-spin text-brand-secondary" />
          Loading organizer portal...
        </div>
      ) : tab === "EVENTS" ? (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void saveEvent(e, true)}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-dark">
              <Plus size={18} className="text-brand-secondary" />
              Submit Event
            </h2>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-slate-600">Title *</label>
                <input
                  required
                  minLength={4}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Mode *</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="ONLINE">Online</option>
                  <option value="OFFLINE">Offline</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Start Date & Time *</label>
                <input
                  required
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">End Date & Time</label>
                <input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Registration Deadline</label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Venue / City *</label>
                <input
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Meeting Link (if online)</label>
                <input
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Duration *</label>
                <input
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Participant Capacity</label>
                <input
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Ticket Fee (INR, 0 = Free)</label>
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">Description *</label>
              <textarea
                required
                minLength={15}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={certificateProvided}
                    onChange={(e) => setCertificateProvided(e.target.checked)}
                    className="h-4 w-4 accent-emerald-700"
                  />
                  Participation certificate provided
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-600">
                  <ImageIcon size={14} />
                  {bannerFile ? bannerFile.name : "Cover Banner"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setBannerFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={(e) => void saveEvent(e as unknown as FormEvent, false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white"
                >
                  <Send size={14} />
                  Submit for Approval
                </button>
              </div>
            </div>
          </form>

          {/* My Events */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-semibold text-brand-dark">Submitted & Draft Events</h3>
            {events.length === 0 ? (
              <p className="text-xs text-slate-500">No events created yet.</p>
            ) : (
              events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 p-4 text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-brand-dark">{ev.title}</p>
                    <p className="text-slate-500">
                      {ev.category} · {ev.mode} · {new Date(ev.startDate).toLocaleString("en-IN")} · Status:{" "}
                      <strong>{ev.status}</strong> · {ev.registrationsCount} registered
                    </p>
                    {ev.rejectionReason && (
                      <p className="rounded bg-red-50 px-2.5 py-1 text-red-700">
                        Rejected: {ev.rejectionReason}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(ev.status === "DRAFT" || ev.status === "REJECTED") && (
                      <button
                        type="button"
                        onClick={() =>
                          void organizerEventService.submitEvent(ev.id).then(loadData)
                        }
                        className="rounded-lg bg-brand-primary px-3 py-1.5 font-semibold text-white"
                      >
                        Submit
                      </button>
                    )}
                    {ev.status === "PUBLISHED" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void organizerEventService
                              .getEventRegistrations(ev.id)
                              .then((res) =>
                                setSelectedRegistrants({
                                  eventTitle: ev.title,
                                  items: res.data,
                                })
                              )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700"
                        >
                          <Users size={13} />
                          Registrants ({ev.registrationsCount})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void organizerEventService
                              .cancelEvent(ev.id, "Cancelled by organizer")
                              .then(loadData)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-semibold text-red-700"
                        >
                          <XCircle size={13} />
                          Cancel Event
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedRegistrants && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-brand-dark">
                  Registrants for {selectedRegistrants.eventTitle}
                </h4>
                <button
                  type="button"
                  onClick={() => setSelectedRegistrants(null)}
                  className="text-xs text-slate-500 hover:underline"
                >
                  Close
                </button>
              </div>
              {selectedRegistrants.items.length === 0 ? (
                <p className="text-xs text-slate-500">No registrants yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {selectedRegistrants.items.map((r) => (
                    <div key={r.id} className="flex justify-between py-2">
                      <span>{r.user.fullName}</span>
                      <span className="font-semibold text-slate-600">{r.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void saveCourse(e, true)}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-semibold text-brand-dark">Submit Short Course</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <input
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="Course Title *"
                className="md:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                value={cCategory}
                onChange={(e) => setCCategory(e.target.value)}
                placeholder="Category *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                value={cInstructor}
                onChange={(e) => setCInstructor(e.target.value)}
                placeholder="Lead Instructor *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                value={cDuration}
                onChange={(e) => setCDuration(e.target.value)}
                placeholder="Duration (e.g. 2 Weeks) *"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <select
                  value={cMode}
                  onChange={(e) => setCMode(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="ONLINE">Online</option>
                  <option value="OFFLINE">Offline</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={cPrice}
                  onChange={(e) => setCPrice(e.target.value)}
                  placeholder="Fee"
                  className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <textarea
              required
              minLength={15}
              rows={3}
              value={cDescription}
              onChange={(e) => setCDescription(e.target.value)}
              placeholder="Course syllabus & objectives *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={(e) => void saveCourse(e as unknown as FormEvent, false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Save Draft
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white"
              >
                Submit for Approval
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="font-semibold text-brand-dark">Submitted Courses</h3>
            {courses.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-4 text-xs"
              >
                <div>
                  <p className="font-semibold text-brand-dark">{c.title}</p>
                  <p className="text-slate-500">
                    {c.category} · {c.instructorName} · Status: <strong>{c.status}</strong> ·{" "}
                    {c.enrollmentsCount} enrolled
                  </p>
                  {c.rejectionReason && (
                    <p className="text-red-600">Rejected: {c.rejectionReason}</p>
                  )}
                </div>
                {(c.status === "DRAFT" || c.status === "REJECTED") && (
                  <button
                    type="button"
                    onClick={() =>
                      void organizerEventService.submitCourse(c.id).then(loadData)
                    }
                    className="rounded-lg bg-brand-primary px-3 py-1.5 font-semibold text-white"
                  >
                    Submit
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

