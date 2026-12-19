"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ShieldCheck,
  UploadCloud,
  Trash2,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { employerService } from "@/services/employerService";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500";

export default function EmployerVerificationPage() {
  const [status, setStatus] = useState("PENDING");
  const [orgName, setOrgName] = useState("");
  const [docs, setDocs] = useState<
    Array<{
      id: string;
      documentType: string;
      title: string;
      registrationNumber: string;
      fileName: string;
      fileSize: number;
      status: string;
      rejectionReason?: string;
      submittedAt: string;
    }>
  >([]);
  const [documentType, setDocumentType] = useState("REGISTRATION_CERTIFICATE");
  const [title, setTitle] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resubmittingId, setResubmittingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadDocs() {
    try {
      setLoading(true);
      const res = await employerService.listVerificationDocs();
      setStatus(res.verificationStatus);
      setOrgName(res.organizationName);
      setDocs(res.documents);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load verification status."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadDocs(), 0);
    return () => window.clearTimeout(id);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file || submitting) return;
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await employerService.submitVerificationDoc({
        documentType,
        title: title.trim(),
        registrationNumber: registrationNumber.trim() || undefined,
        file,
      });
      setTitle("");
      setRegistrationNumber("");
      setFile(null);
      await loadDocs();
      setMessage("Verification document submitted for admin review.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit document."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this verification document?")) return;
    try {
      await employerService.deleteVerificationDoc(id);
      await loadDocs();
      setMessage("Verification document deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete document."
      );
    }
  }

  async function handleResubmit(
    doc: {
      id: string;
      documentType: string;
      title: string;
      registrationNumber: string;
    },
    replacementFile: File | null
  ) {
    if (!replacementFile || resubmittingId) return;
    setResubmittingId(doc.id);
    setError("");
    setMessage("");
    try {
      await employerService.resubmitVerificationDoc(doc.id, {
        documentType: doc.documentType,
        title: doc.title,
        registrationNumber: doc.registrationNumber || undefined,
        file: replacementFile,
      });
      await loadDocs();
      setMessage(`Document "${doc.title}" re-uploaded for fresh admin verification.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to re-upload document."
      );
    } finally {
      setResubmittingId(null);
    }
  }

  async function handleDownload(id: string, fileName: string) {
    try {
      const blob = await employerService.downloadVerificationDoc(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to download document."
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Organization Verification
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Submit official registration certificates and healthcare licenses for{" "}
            {orgName || "your organization"}.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
          <ShieldCheck size={16} />
          Status: {status.replace(/_/g, " ")}
        </span>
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
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="text-lg font-semibold text-brand-dark">
          Submit Organization Document
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-slate-600">
              Document Type
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className={inputClass}
            >
              <option value="REGISTRATION_CERTIFICATE">
                Registration Certificate
              </option>
              <option value="HEALTHCARE_LICENSE">Healthcare License</option>
              <option value="ACCREDITATION">Accreditation Certificate</option>
              <option value="TAX_DOCUMENT">Tax / GST / PAN Document</option>
              <option value="OTHER">Other Official Document</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Document Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Clinical Establishment Registration"
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Registration / License Number
            </label>
            <input
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">
              Document File (PDF, JPG, PNG up to 5MB) *
            </label>
            <input
              required
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting || !file}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <UploadCloud size={16} />
          )}
          {submitting ? "Submitting..." : "Submit Document"}
        </button>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-brand-dark">
          Submitted Documents ({docs.length})
        </h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading documents...</p>
        ) : docs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No verification documents submitted yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-brand-secondary">
                      {doc.documentType.replace(/_/g, " ")}
                    </p>
                    <h3 className="mt-1 font-semibold text-brand-dark">
                      {doc.title}
                    </h3>
                    {doc.registrationNumber && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        Reg #: {doc.registrationNumber}
                      </p>
                    )}
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {doc.status}
                  </span>
                </div>
                {doc.rejectionReason && (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                    Rejection Reason: {doc.rejectionReason}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => void handleDownload(doc.id, doc.fileName)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-secondary hover:underline"
                  >
                    <Download size={14} />
                    {doc.fileName}
                  </button>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      {resubmittingId === doc.id ? "Uploading..." : "Re-upload"}
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="sr-only"
                        disabled={resubmittingId === doc.id}
                        onChange={(e) => {
                          const f = e.target.files?.[0] ?? null;
                          e.target.value = "";
                          void handleResubmit(doc, f);
                        }}
                      />
                    </label>
                    {(doc.status === "PENDING" || doc.status === "REJECTED") && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(doc.id)}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

