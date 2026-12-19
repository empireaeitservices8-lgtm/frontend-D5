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
  UploadCloud,
  ShieldCheck,
} from "lucide-react";

import Link from "next/link";
import type { ApplyJobPayload } from "@/types/jobApplication";
import { resumeService } from "@/services/resumeService";
import { credentialService } from "@/services/credentialService";
import { formatFileSize, type Resume } from "@/types/resume";
import { credentialTypes, type Credential } from "@/types/credential";

interface ApplyModalJob {
  id: string;
  title: string;
  employerName: string;
  location: string;
  jobType: string;
  requiredCertifications?: string[];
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
  const [resumesLoadFailed, setResumesLoadFailed] = useState(false);
  const [storageCheckReloadKey, setStorageCheckReloadKey] = useState(0);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [uploadingInline, setUploadingInline] = useState(false);
  const [inlineResumeFile, setInlineResumeFile] = useState<File | null>(null);
  const [inlineResumeName, setInlineResumeName] = useState("");
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loadingCredentials, setLoadingCredentials] = useState(true);
  const [selectedCredentialIds, setSelectedCredentialIds] = useState<string[]>(
    []
  );
  const [nowTs] = useState(() => Date.now());
  const [coverLetter, setCoverLetter] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [res, credRes] = await Promise.all([
          resumeService.getResumes(),
          credentialService.getCredentials({ limit: 50 }).catch(() => null),
        ]);
        if (!active) return;
        setResumes(res.data);
        setResumesLoadFailed(false);
        const def =
          res.data.find((r) => r.isDefault && r.fileAvailable !== false) ??
          res.data.find((r) => r.fileAvailable !== false) ??
          res.data[0];
        if (def) setSelectedResumeId(def.id);
        if (credRes?.data?.credentials) {
          setCredentials(credRes.data.credentials);
          const verifiedIds = credRes.data.credentials
            .filter(
              (c) =>
                c.status === "VERIFIED" &&
                c.fileAvailable !== false &&
                (!c.expiryDate || new Date(c.expiryDate).getTime() >= Date.now())
            )
            .map((c) => c.id);
          if (verifiedIds.length > 0) {
            setSelectedCredentialIds([verifiedIds[0]]);
          }
        }
      } catch {
        if (active) setResumesLoadFailed(true);
      } finally {
        if (active) {
          setLoadingResumes(false);
          setLoadingCredentials(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [storageCheckReloadKey]);

  async function handleInlineUpload() {
    if (!inlineResumeFile || uploadingInline) return;
    setError("");
    if (
      inlineResumeFile.type !== "application/pdf" ||
      !inlineResumeFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF file.");
      return;
    }
    if (inlineResumeFile.size > 5 * 1024 * 1024) {
      setError("Resume file size must not exceed 5 MB.");
      return;
    }
    const cleanName =
      inlineResumeName.trim() ||
      inlineResumeFile.name.replace(/\.pdf$/i, "").slice(0, 100);
    setUploadingInline(true);
    try {
      const uploadedRes = await resumeService.uploadResume(
        inlineResumeFile,
        cleanName
      );
      const uploaded: Resume = {
        ...uploadedRes.data,
        fileAvailable: true,
        availabilityStatus: "AVAILABLE",
      };
      setResumes((prev) => [uploaded, ...prev]);
      setSelectedResumeId(uploaded.id);
      setInlineResumeFile(null);
      setInlineResumeName("");
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload resume."
      );
    } finally {
      setUploadingInline(false);
    }
  }

  const selectedResume = resumes.find((r) => r.id === selectedResumeId);
  const selectedResumeUnavailable = selectedResume?.fileAvailable === false;
  const hasTemporaryStorageWarning =
    selectedResume?.availabilityStatus === "TEMPORARY_ERROR" ||
    credentials.some((c) => c.availabilityStatus === "TEMPORARY_ERROR");
  const requiresVerifiedCredential =
    Array.isArray(job.requiredCertifications) &&
    job.requiredCertifications.length > 0;

  function isCredentialExpired(cred: Credential) {
    return Boolean(
      cred.expiryDate && new Date(cred.expiryDate).getTime() < nowTs
    );
  }

  function toggleCredentialSelection(id: string) {
    setSelectedCredentialIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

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

    if (!selectedResumeId) {
      setError(
        "Please select or upload a resume before submitting your application."
      );
      return;
    }

    if (selectedResumeUnavailable) {
      setError(
        "Selected resume file is missing or unavailable on the server. Please select an available resume or upload a new PDF below."
      );
      return;
    }

    if (requiresVerifiedCredential) {
      const selectedDocs = credentials.filter((c) =>
        selectedCredentialIds.includes(c.id)
      );
      if (
        !selectedDocs.some(
          (c) =>
            c.status === "VERIFIED" &&
            !isCredentialExpired(c) &&
            c.fileAvailable !== false
        )
      ) {
        setError(
          "This job requires at least one verified, active, and available professional licence or credential."
        );
        return;
      }
    }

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
        resumeId: selectedResumeId,
        credentialIds: selectedCredentialIds,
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
            ) : resumesLoadFailed ? (
              <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                Unable to load your uploaded resumes. Please refresh or upload a PDF resume below.
              </p>
            ) : resumes.length > 0 ? (
              <div className="mt-4 space-y-3">
                <label
                  htmlFor="application-resume"
                  className="text-sm font-medium text-brand-dark"
                >
                  Select Resume *
                </label>

                <select
                  id="application-resume"
                  required
                  value={selectedResumeId}
                  disabled={submitting || uploadingInline}
                  onChange={(event) => setSelectedResumeId(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none focus:border-emerald-500 disabled:opacity-50"
                >
                  {resumes.map((resume) => (
                    <option key={resume.id} value={resume.id}>
                      {resume.name}
                      {resume.isDefault ? " (Default)" : ""}
                      {resume.fileAvailable === false ? " — File Unavailable (Re-upload required)" : ""}
                    </option>
                  ))}
                </select>

                {selectedResume && (
                  selectedResume.fileAvailable === false ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
                        <AlertCircle size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-amber-900">
                          {selectedResume.name} (File Unavailable)
                        </p>
                        <p className="mt-1 truncate text-xs text-amber-800">
                          {selectedResume.fileName} · File missing on server. Please select another resume or upload a new PDF below.
                        </p>
                      </div>
                    </div>
                  ) : selectedResume.availabilityStatus === "TEMPORARY_ERROR" ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <AlertCircle size={20} className="shrink-0 text-amber-600" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-amber-900">
                            {selectedResume.name} (Storage Check Delayed)
                          </p>
                          <p className="mt-1 text-xs text-amber-800">
                            Temporary storage verification issue encountered. Please retry checking availability or submit to verify.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setLoadingResumes(true);
                          setStorageCheckReloadKey((k) => k + 1);
                        }}
                        className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                      >
                        Retry
                      </button>
                    </div>
                  ) : (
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
                  )
                )}
              </div>
            ) : (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4">
                <FileText size={22} className="mt-0.5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    No resumes uploaded
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-800">
                    Please select or upload a resume before submitting your application.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-brand-dark">
                Upload a New PDF Resume (Max 5 MB)
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  disabled={submitting || uploadingInline}
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    setInlineResumeFile(f);
                    if (f && !inlineResumeName) {
                      setInlineResumeName(
                        f.name.replace(/\.pdf$/i, "").slice(0, 100)
                      );
                    }
                  }}
                  className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-200 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700"
                />
                {inlineResumeFile && (
                  <>
                    <input
                      type="text"
                      value={inlineResumeName}
                      maxLength={100}
                      placeholder="Resume title"
                      onChange={(e) => setInlineResumeName(e.target.value)}
                      className="min-w-[160px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      disabled={uploadingInline}
                      onClick={() => void handleInlineUpload()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
                    >
                      {uploadingInline ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <UploadCloud size={13} />
                      )}
                      {uploadingInline ? "Uploading..." : "Upload & Select"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-brand-secondary" />
                <h3 className="font-semibold text-brand-dark">
                  Professional Licences & Credentials{" "}
                  {requiresVerifiedCredential ? (
                    <span className="text-xs font-semibold text-red-600">
                      (Required)
                    </span>
                  ) : (
                    <span className="text-xs font-normal text-slate-400">
                      (Optional)
                    </span>
                  )}
                </h3>
              </div>
              <Link
                href="/job-seeker/verification"
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Manage Credentials
              </Link>
            </div>

            {requiresVerifiedCredential && (
              <p className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                Required certifications for this role:{" "}
                <strong>{job.requiredCertifications?.join(", ")}</strong>. Attach at
                least one verified, active credential.
              </p>
            )}

            {loadingCredentials ? (
              <p className="mt-3 text-xs text-slate-500">
                Loading your credentials...
              </p>
            ) : credentials.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                No uploaded credentials found.{" "}
                <Link
                  href="/job-seeker/verification"
                  className="font-semibold text-brand-primary underline"
                >
                  Upload your registration or licence
                </Link>{" "}
                to strengthen your application.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {credentials.map((cred) => {
                  const expired = isCredentialExpired(cred);
                  const missingFile = cred.fileAvailable === false;
                  const tempStorageErr = cred.availabilityStatus === "TEMPORARY_ERROR";
                  const ineligible = cred.status === "REJECTED" || expired || missingFile;
                  const checked = selectedCredentialIds.includes(cred.id);
                  return (
                    <label
                      key={cred.id}
                      className={`flex items-start gap-3 rounded-xl border p-3 text-xs transition ${
                        ineligible
                          ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                          : checked
                            ? "cursor-pointer border-emerald-300 bg-emerald-50/40"
                            : "cursor-pointer border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={submitting || ineligible}
                        checked={checked}
                        onChange={() => toggleCredentialSelection(cred.id)}
                        className="mt-0.5 h-4 w-4 accent-emerald-700"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-brand-dark">
                            {cred.title}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              missingFile
                                ? "bg-red-100 text-red-700"
                                : cred.status === "VERIFIED" && !expired
                                  ? "bg-emerald-100 text-emerald-800"
                                  : cred.status === "REJECTED" || expired
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {missingFile
                              ? "FILE UNAVAILABLE"
                              : tempStorageErr
                                ? "RETRY CHECK"
                                : expired
                                  ? "EXPIRED"
                                  : cred.status.replaceAll("_", " ")}
                          </span>
                        </div>
                        <p className="mt-0.5 text-slate-500">
                          {credentialTypes[cred.type] || cred.type} ·{" "}
                          {cred.issuingAuthority} · Reg #{cred.registrationNumber}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {hasTemporaryStorageWarning && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <span>
                  Temporary file storage verification issue encountered. Please retry checking availability — you do not need to re-upload valid documents.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLoadingResumes(true);
                    setLoadingCredentials(true);
                    setStorageCheckReloadKey((k) => k + 1);
                  }}
                  className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100"
                >
                  Retry
                </button>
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
            disabled={submitting || !confirmed || selectedResumeUnavailable}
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
