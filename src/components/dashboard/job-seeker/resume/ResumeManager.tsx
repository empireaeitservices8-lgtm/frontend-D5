
"use client";

import {
  useRef,
  useState,
  useEffect,
  type FormEvent,
} from "react";

import {
  FileText,
  UploadCloud,
  FolderOpen,
  Star,
  HardDrive,
  Info,
  X,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import { resumeService } from "@/services/resumeService";

import {
  MAX_RESUMES,
  formatFileSize,
  type Resume,
} from "@/types/resume";

import ResumeCard from "./ResumeCard";

export default function ResumeManager() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadResumes() {
    try {
      setLoadingResumes(true);
      const res = await resumeService.getResumes();
      setResumes(res.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load resumes."
      );
    } finally {
      setLoadingResumes(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadResumes(), 0);
    return () => window.clearTimeout(id);
  }, []);

  const defaultResume =
    resumes.find((item) => item.isDefault) || resumes[0];

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const uploadingRef = useRef(false);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [resumeName, setResumeName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [dialogError, setDialogError] = useState("");

  const [selectedResume, setSelectedResume] =
    useState<Resume | null>(null);

  const [dialogMode, setDialogMode] = useState<
    "RENAME" | "DELETE" | null
  >(null);

  const [newName, setNewName] = useState("");

  const totalSize = resumes.reduce(
    (total, resume) => total + resume.fileSize,
    0
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialogMode && dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => dialog?.close();
  }, [dialogMode]);

  function handleFileSelection(file?: File) {
    if (!file || uploadingRef.current) return;

    setError("");
    setMessage("");
    setSelectedFile(null);
    setResumeName("");

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      return;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    if (resumes.length >= MAX_RESUMES) {
      setError("Maximum resume upload limit reached.");
      return;
    }

    setSelectedFile(file);

    setResumeName(
      file.name.replace(/\.pdf$/i, "").slice(0, 100)
    );
  }

  async function handleUpload(event: FormEvent) {
    event.preventDefault();

    if (!selectedFile || uploadingRef.current) return;

    uploadingRef.current = true;

    try {
      setUploading(true);
      setError("");
      setMessage("");

      await resumeService.uploadResume(selectedFile, resumeName);
      await loadResumes();

      setMessage("Resume uploaded successfully.");

      setSelectedFile(null);
      setResumeName("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload resume."
      );
    } finally {
      uploadingRef.current = false;
      setUploading(false);
    }
  }

  function openRenameDialog(resume: Resume) {
    setSelectedResume(resume);
    setNewName(resume.name);
    setDialogError("");
    setDialogMode("RENAME");
  }

  function openDeleteDialog(resume: Resume) {
    setSelectedResume(resume);
    setDialogError("");
    setDialogMode("DELETE");
  }

  function closeDialog() {
    setDialogMode(null);
    setSelectedResume(null);
    setNewName("");
    setDialogError("");
  }

  async function handleRename(event: FormEvent) {
    event.preventDefault();

    if (!selectedResume) return;

    try {
      await resumeService.updateResume(selectedResume.id, {
        name: newName,
      });
      await loadResumes();

      setError("");
      setMessage("Resume renamed successfully.");

      closeDialog();
    } catch (err) {
      setDialogError(
        err instanceof Error
          ? err.message
          : "Unable to rename resume."
      );
    }
  }

  async function handleDelete() {
    if (!selectedResume) return;

    try {
      await resumeService.deleteResume(selectedResume.id);
      await loadResumes();

      setError("");
      setMessage("Resume deleted successfully.");

      closeDialog();
    } catch (err) {
      setDialogError(
        err instanceof Error
          ? err.message
          : "Unable to delete resume."
      );
    }
  }

  async function handleSetDefault(resumeId: string) {
    try {
      await resumeService.setDefaultResume(resumeId);
      await loadResumes();

      setError("");
      setMessage("Default resume updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to set default resume."
      );
    }
  }

  async function handleDownload(resume: Resume, preview = false) {
    try {
      const blob = await resumeService.downloadResume(resume.id);
      const url = URL.createObjectURL(blob);
      if (preview) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = resume.fileName || `${resume.name}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to access resume file."
      );
    }
  }

  const stats = [
    {
      label: "Uploaded Resumes",
      value: `${resumes.length}/${MAX_RESUMES}`,
      icon: FolderOpen,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Default Resume",
      value: defaultResume?.name || "Not selected",
      icon: Star,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Total File Size",
      value: formatFileSize(totalSize),
      icon: HardDrive,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
          My Resume
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Upload and manage your professional resumes.
        </p>
      </div>

      {/* Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-7 text-white sm:p-9">

        <FileText
          size={220}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-12 -right-6 text-white/10"
        />

        <div className="relative max-w-xl">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <FileText size={25} />
          </div>

          <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">
            Your experience. Your next opportunity.
          </h2>

          <p className="mt-3 text-sm leading-7 text-emerald-100">
            Showcase your healthcare experience,
            qualifications and professional achievements
            with an updated resume.
          </p>

        </div>
      </section>

      {/* Security Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-500">

        <Info
          size={19}
          className="mt-0.5 shrink-0 text-brand-secondary"
        />

        Resumes are securely stored on the server and only shared
        when you attach them to a job application.

      </div>

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={20} />

          <span className="flex-1">{message}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />

          <span className="flex-1">{error}</span>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Statistics */}

      <section className="grid gap-4 sm:grid-cols-3">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={23} />
              </div>

              <div className="min-w-0">

                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>

                <p
                  title={stat.value}
                  className="mt-2 truncate text-lg font-semibold text-brand-dark"
                >
                  {stat.value}
                </p>

              </div>
            </div>
          );
        })}

      </section>

      {/* Upload Section */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h2 className="text-xl font-semibold text-brand-dark">
          Upload New Resume
        </h2>

        <p className="mt-2 text-xs leading-6 text-slate-500">
          Upload a PDF resume to use when applying for
          healthcare jobs.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          disabled={uploading}
          onChange={(event) => {
            handleFileSelection(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        {resumes.length >= MAX_RESUMES ? (
          <div className="mt-5 rounded-xl bg-amber-50 p-5 text-sm text-amber-700">
            You have reached the maximum of {MAX_RESUMES}
            {" "}resumes. Delete an existing resume to
            upload another.
          </div>
        ) : (
          <form onSubmit={handleUpload} className="mt-5">

            {!selectedFile ? (
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);

                  handleFileSelection(
                    event.dataTransfer.files[0]
                  );
                }}
                className={`rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                  dragging
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-brand-secondary">
                  <UploadCloud size={32} />
                </div>

                <h3 className="mt-5 font-semibold text-brand-dark">
                  Drag and drop your resume here
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  or browse files from your device
                </p>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white"
                >
                  Browse Files
                </button>

                <p className="mt-4 text-xs text-slate-400">
                  PDF only · Maximum file size: 5 MB
                </p>

              </div>
            ) : (
              <div className="space-y-5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <FileText size={25} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="truncate text-sm font-semibold text-brand-dark">
                      {selectedFile.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatFileSize(selectedFile.size)}
                    </p>

                  </div>

                  <button
                    type="button"
                    disabled={uploading}
                    aria-label="Remove selected file"
                    onClick={() => {
                      setSelectedFile(null);
                      setResumeName("");
                    }}
                    className="rounded-lg p-2 text-slate-500"
                  >
                    <X size={20} />
                  </button>

                </div>

                <div>
                  <label
                    htmlFor="resume-name"
                    className="text-sm font-medium text-brand-dark"
                  >
                    Resume Name
                  </label>

                  <input
                    id="resume-name"
                    value={resumeName}
                    required
                    maxLength={100}
                    disabled={uploading}
                    onChange={(event) =>
                      setResumeName(event.target.value)
                    }
                    placeholder="Example: Nursing Resume"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={uploading || !resumeName.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <UploadCloud size={18} />
                  )}

                  {uploading
                    ? "Uploading..."
                    : "Upload Resume"}
                </button>

              </div>
            )}

          </form>
        )}

      </section>

      {/* Uploaded Resumes */}

      <section>

        <div className="mb-5 flex items-center justify-between">

          <h2 className="text-xl font-semibold text-brand-dark">
            Your Resumes
          </h2>

          <span className="text-xs text-slate-500">
            {resumes.length} uploaded
          </span>

        </div>

        {loadingResumes ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
            <Loader2 size={20} className="mr-2 animate-spin text-brand-secondary" />
            Loading your resumes...
          </div>
        ) : resumes.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

            {resumes.map((resume) => (
              <ResumeCard
                key={resume.id}
                resume={resume}
                onRename={openRenameDialog}
                onDelete={openDeleteDialog}
                onSetDefault={handleSetDefault}
                onDownload={handleDownload}
              />
            ))}

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">
              <FolderOpen size={37} strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-brand-dark">
              No resumes uploaded yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              Upload your first resume to prepare for
              your next healthcare job application.
            </p>

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
            >
              <UploadCloud size={18} />
              Upload First Resume
            </button>

          </div>
        )}

      </section>

      {/* Resume Tips */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
            <ShieldCheck size={23} />
          </div>

          <h2 className="font-semibold text-brand-dark">
            Resume Best Practices
          </h2>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">

          {[
            "Keep your contact information updated.",
            "Highlight relevant healthcare qualifications.",
            "Include professional registrations and certifications.",
            "Avoid including unnecessary sensitive personal information.",
            "Tailor your resume to the role you are applying for.",
            "Set your most recent resume as the default.",
          ].map((tip) => (
            <div
              key={tip}
              className="flex items-start gap-3 text-sm leading-6 text-slate-600"
            >
              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-brand-secondary"
              />

              {tip}
            </div>
          ))}

        </div>

      </section>

      {/* Rename / Delete Dialog */}

      {dialogMode && selectedResume && (
        <dialog
          ref={dialogRef}
          aria-labelledby="resume-dialog-title"
          onCancel={(event) => {
            event.preventDefault();
            closeDialog();
          }}
          className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 shadow-2xl backdrop:bg-slate-950/50"
        >

          <div className="flex items-center justify-between">

            <h2
              id="resume-dialog-title"
              className="text-xl font-semibold text-brand-dark"
            >
              {dialogMode === "RENAME"
                ? "Rename Resume"
                : "Delete Resume"}
            </h2>

            <button
              type="button"
              aria-label="Close dialog"
              onClick={closeDialog}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>

          </div>

          {dialogMode === "RENAME" ? (
            <form onSubmit={handleRename} className="mt-5">

              <label
                htmlFor="new-resume-name"
                className="text-sm font-medium text-slate-600"
              >
                Resume Name
              </label>

              <input
                id="new-resume-name"
                value={newName}
                required
                maxLength={100}
                onChange={(event) =>
                  setNewName(event.target.value)
                }
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />

              {dialogError && (
                <p role="alert" className="mt-3 text-xs text-red-600">
                  {dialogError}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={closeDialog}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
                >
                  Save Changes
                </button>

              </div>

            </form>
          ) : (
            <div className="mt-5">

              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={26} />
              </div>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                Are you sure you want to delete{" "}
                <strong>{selectedResume.name}</strong>?
                This will remove the resume from your
                available resume list.
              </p>

              {selectedResume.isDefault && (
                <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-6 text-amber-700">
                  This is your default resume. Another
                  available resume will become the default.
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={closeDialog}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Delete Resume
                </button>

              </div>

            </div>
          )}

        </dialog>
      )}

    </div>
  );
}
