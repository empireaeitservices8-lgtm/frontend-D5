"use client";

import { useEffect, useState, type FormEvent } from "react";
import { GraduationCap, Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { adminService } from "@/services/adminService";

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Array<Record<string, unknown>>>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Critical Care");
  const [instructorName, setInstructorName] = useState("");
  const [duration, setDuration] = useState("4 Weeks");
  const [mode, setMode] = useState("ONLINE");
  const [price, setPrice] = useState("0");
  const [status, setStatus] = useState("PUBLISHED");
  const [certificateProvided, setCertificateProvided] = useState(true);
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadCourses() {
    try {
      const data = await adminService.listCourses();
      setCourses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load courses.");
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadCourses(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await adminService.createCourse({
        title: title.trim(),
        category: category.trim(),
        instructorName: instructorName.trim(),
        duration: duration.trim(),
        mode,
        price: Number(price) || 0,
        currency: "INR",
        status,
        certificateProvided,
        description: description.trim(),
      });
      setTitle("");
      setInstructorName("");
      setDescription("");
      await loadCourses();
      setMessage("Course created successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create course.");
    }
  }

  async function handleToggleStatus(id: string, nextStatus: string) {
    try {
      await adminService.updateCourse(id, { status: nextStatus });
      await loadCourses();
      setMessage(`Course status changed to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update course.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          Courses Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage continuing medical and nursing education courses.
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
          Create Course
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-600">
              Course Title *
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
              Category *
            </label>
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Instructor Name *
            </label>
            <input
              required
              value={instructorName}
              onChange={(e) => setInstructorName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Duration *
            </label>
            <input
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
              Completion Certificate
            </label>
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          Create Course
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 font-semibold text-brand-dark">
          <GraduationCap size={18} className="text-brand-secondary" />
          All Courses ({courses.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {courses.map((course) => {
            const id = String(course.id);
            const cStatus = String(course.status);
            return (
              <div
                key={id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-brand-dark">
                    {String(course.title)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {String(course.category)} · {String(course.instructorName)} ·{" "}
                    {String(course.duration)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">
                    {cStatus}
                  </span>
                  {cStatus === "PENDING_APPROVAL" ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void adminService
                            .approveCourse(id)
                            .then(() => {
                              setMessage("Course approved and published.");
                              return loadCourses();
                            })
                        }
                        className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const reason = window.prompt(
                            "Rejection reason (min 5 chars):"
                          );
                          if (reason) {
                            void adminService
                              .rejectCourse(id, reason)
                              .then(() => {
                                setMessage("Course rejected.");
                                return loadCourses();
                              });
                          }
                        }}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                      >
                        Reject
                      </button>
                    </>
                  ) : cStatus !== "PUBLISHED" ? (
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(id, "PUBLISHED")}
                      className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(id, "ARCHIVED")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      Archive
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

