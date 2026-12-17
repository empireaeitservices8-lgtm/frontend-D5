"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  X,
  Building2,
  MapPin,
  BriefcaseBusiness,
  FileText,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import type { ApplyJobPayload } from "@/types/jobApplication";
import { resumeService } from "@/services/resumeService";
import { formatFileSize, type Resume } from "@/types/resume";

interface ApplyModalJob {
  id: string;
  title: string;
  employerName: string;
  location: string;
  jobType: string;
}

interface ApplyJobModalProps {
  job: ApplyModalJob;
  onClose: () => void;
  onSubmit: (payload: ApplyJobPayload) => Promise<void>;
}

export default function ApplyJobModal({
  job,
  onClose,
  onSubmit,
}: ApplyJobModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submittingRef = useRef(false);

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await resumeService.getResumes();
        if (!active) return;
        setResumes(res.data);
        const def = res.data.find((r) => r.isDefault) ?? res.data[0];
        if (def) setSelectedResumeId(def.id);
      } catch {
        // Allow applying even if resumes fail to load
      } finally {
        if (active) setLoadingResumes(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const selectedResume = resumes.find((r) => r.id === selectedResumeId);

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

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submittingRef.current) return;

    setError("");

    if (!confirmed) {
      setError("Please confirm before submitting your application.");
      return;
    }

    if (coverLetter.trim().length > 2000) {
      setError("Cover letter must not exceed 2000 characters.");
      return;
    }

    submittingRef.current = true;

    try {
      setSubmitting(true);
      await onSubmit({
        jobId: job.id,
        coverLetter: coverLetter.trim(),
        resumeId: selectedResumeId || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your application. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="apply-job-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-6">
        <div>
          <h2
            id="apply-job-title"
            className="text-xl font-semibold text-brand-dark"
          >
            Apply for Job
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Submit your application directly to {job.employerName}.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close application"
          disabled={submitting}
          onClick={handleClose}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
        >
          <X size={23} />
        </button>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6 p-6">
          <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-brand-secondary">
                <Building2 size={27} />
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-brand-dark">
                  {job.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {job.employerName}
                </p>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={15} />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BriefcaseBusiness size={15} />
                    {job.jobType.replaceAll("_", " ")}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-2">
              <FileText size={20} className="text-brand-secondary" />
              <h3 className="font-semibold text-brand-dark">
                Attach Your Resume
              </h3>
            </div>

            {loadingResumes ? (
              <p className="mt-3 text-xs text-slate-500">
                Loading your uploaded resumes...
              </p>
            ) : resumes.length > 0 ? (
              <div className="mt-4 space-y-3">
                <label
                  htmlFor="application-resume"
                  className="text-sm font-medium text-brand-dark"
                >
                  Select Resume (Optional)
                </label>

                <select
                  id="application-resume"
                  value={selectedResumeId}
                  disabled={submitting}
                  onChange={(event) => setSelectedResumeId(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none focus:border-emerald-500 disabled:opacity-50"
                >
                  <option value="">Apply without a resume</option>
                  {resumes.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.name}
                      {resume.isDefault ? " (Default)" : ""}
                    </option>
                  ))}
                </select>

                {selectedResume && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                      <FileText size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-brand-dark">
                        {selectedResume.name}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {selectedResume.fileName}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        PDF · {formatFileSize(selectedResume.fileSize)}
                      </p>
                    </div>

                    <CheckCircle2
                      size={20}
                      className="shrink-0 text-emerald-600"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5">
                <FileText size={23} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-600">
                    No resumes uploaded
                  </p>
                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    Visit My Resume in your dashboard to upload your PDF CV, or
                    continue without attaching a resume.
                  </p>
                </div>
              </div>
            )}
          </section>

          <section>
            <label
              htmlFor="cover-letter"
              className="font-semibold text-brand-dark"
            >
              Cover Letter{" "}
              <span className="text-xs font-normal text-slate-400">
                (Optional)
              </span>
            </label>

            <textarea
              id="cover-letter"
              value={coverLetter}
              disabled={submitting}
              maxLength={2000}
              rows={5}
              onChange={(event) => setCoverLetter(event.target.value)}
              placeholder="Introduce yourself and highlight relevant clinical experience..."
              className="mt-3 w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700 outline-none focus:border-emerald-500 disabled:opacity-50"
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {coverLetter.length}/2000 characters
            </p>
          </section>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={submitting}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-emerald-700"
            />
            <span className="text-sm leading-6 text-slate-600">
              I confirm that the information provided in this application is
              accurate and authorise sharing my profile with {job.employerName}.
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <footer className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 bg-white p-6">
          <button
            type="button"
            disabled={submitting}
            onClick={handleClose}
            className="rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || !confirmed}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={18} />
            )}
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
