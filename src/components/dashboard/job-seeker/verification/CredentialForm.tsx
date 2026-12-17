
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  X,
  UploadCloud,
  FileText,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import {
  credentialTypes,
  ALLOWED_CREDENTIAL_FILE_TYPES,
  MAX_CREDENTIAL_FILE_SIZE,
  type Credential,
  type CredentialType,
  type CredentialPayload,
} from "@/types/credential";

import { formatFileSize } from "@/types/resume";

interface CredentialFormProps {
  credential?: Credential;
  onClose: () => void;
  onSubmit: (
    payload: CredentialPayload
  ) => Promise<void>;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500 disabled:opacity-50";

export default function CredentialForm({
  credential,
  onClose,
  onSubmit,
}: CredentialFormProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const submittingRef = useRef(false);

  const [type, setType] =
    useState<CredentialType>(
      credential?.type ||
        "EDUCATIONAL_QUALIFICATION"
    );

  const [title, setTitle] = useState(
    credential?.title || ""
  );

  const [issuingAuthority, setIssuingAuthority] =
    useState(credential?.issuingAuthority || "");

  const [registrationNumber, setRegistrationNumber] =
    useState(credential?.registrationNumber || "");

  const [issueDate, setIssueDate] = useState(
    credential?.issueDate || ""
  );

  const [expiryDate, setExpiryDate] = useState(
    credential?.expiryDate || ""
  );

  const [file, setFile] =
    useState<File | null>(null);

  const [confirmed, setConfirmed] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const requiresRegistration = [
    "MEDICAL_COUNCIL_REGISTRATION",
    "NURSING_COUNCIL_REGISTRATION",
    "PROFESSIONAL_LICENSE",
  ].includes(type);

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

  function handleFileSelection(
    selected?: File
  ) {
    if (!selected || submittingRef.current) {
      return;
    }

    setError("");
    setFile(null);

    if (
      !ALLOWED_CREDENTIAL_FILE_TYPES.includes(
        selected.type
      )
    ) {
      setError(
        "Please select a PDF, JPG or PNG file."
      );

      return;
    }

    if (
      selected.size > MAX_CREDENTIAL_FILE_SIZE ||
      selected.size === 0
    ) {
      setError(
        "Please select a non-empty file up to 5 MB."
      );

      return;
    }

    setFile(selected);
  }

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");

    if (!file) {
      setError(
        "Please upload a supporting document."
      );

      return;
    }

    if (!confirmed) {
      setError(
        "Please confirm the document information."
      );

      return;
    }

    submittingRef.current = true;

    try {
      setSubmitting(true);

      await onSubmit({
        type,
        title,
        issuingAuthority,
        registrationNumber,
        issueDate,
        expiryDate,
        file,
      });

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit credential."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="credential-form-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-6">

        <div>
          <h2
            id="credential-form-title"
            className="text-xl font-semibold text-brand-dark"
          >
            {credential
              ? "Resubmit Credential"
              : "Submit New Credential"}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Provide your professional document details.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close form"
          disabled={submitting}
          onClick={handleClose}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={23} />
        </button>

      </header>

      <form onSubmit={handleSubmit}>

        <fieldset
          disabled={submitting}
          className="space-y-5 p-6"
        >

          {credential?.rejectionReason && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-semibold">
                Previous Rejection Reason
              </p>

              <p className="mt-2">
                {credential.rejectionReason}
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="credential-type"
              className="text-sm font-medium text-brand-dark"
            >
              Credential Type *
            </label>

            <select
              id="credential-type"
              value={type}
              onChange={(event) =>
                setType(
                  event.target.value as CredentialType
                )
              }
              className={inputClass}
            >
              {Object.entries(credentialTypes).map(
                ([value, label]) => (
                  <option
                    key={value}
                    value={value}
                  >
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="credential-title"
              className="text-sm font-medium text-brand-dark"
            >
              Credential Title *
            </label>

            <input
              id="credential-title"
              value={title}
              required
              maxLength={150}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Example: B.Sc Nursing Certificate"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="issuing-authority"
              className="text-sm font-medium text-brand-dark"
            >
              Issuing Authority *
            </label>

            <input
              id="issuing-authority"
              value={issuingAuthority}
              required
              maxLength={150}
              onChange={(event) =>
                setIssuingAuthority(
                  event.target.value
                )
              }
              placeholder="University, council or institution"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="registration-number"
              className="text-sm font-medium text-brand-dark"
            >
              Registration / Certificate Number
              {requiresRegistration
                ? " *"
                : " (Optional)"}
            </label>

            <input
              id="registration-number"
              value={registrationNumber}
              required={requiresRegistration}
              maxLength={100}
              onChange={(event) =>
                setRegistrationNumber(
                  event.target.value
                )
              }
              placeholder="Enter registration number"
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            <div>
              <label
                htmlFor="credential-issue-date"
                className="text-sm font-medium text-brand-dark"
              >
                Issue Date *
              </label>

              <input
                id="credential-issue-date"
                type="date"
                value={issueDate}
                required
                onChange={(event) =>
                  setIssueDate(event.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="credential-expiry-date"
                className="text-sm font-medium text-brand-dark"
              >
                Expiry Date (Optional)
              </label>

              <input
                id="credential-expiry-date"
                type="date"
                value={expiryDate}
                min={issueDate || undefined}
                onChange={(event) =>
                  setExpiryDate(event.target.value)
                }
                className={inputClass}
              />

              <p className="mt-1 text-xs text-slate-400">
                Leave empty if the credential does not expire.
              </p>
            </div>

          </div>

          <section>

            <p className="text-sm font-medium text-brand-dark">
              Supporting Document *
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(event) => {
                handleFileSelection(
                  event.target.files?.[0]
                );

                event.target.value = "";
              }}
            />

            {file ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                <FileText
                  size={28}
                  className="shrink-0 text-brand-secondary"
                />

                <div className="min-w-0 flex-1">

                  <p className="truncate text-sm font-semibold text-brand-dark">
                    {file.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatFileSize(file.size)}
                  </p>

                </div>

                <button
                  type="button"
                  aria-label="Remove document"
                  onClick={() => setFile(null)}
                  className="p-2 text-slate-500"
                >
                  <X size={20} />
                </button>

              </div>
            ) : (
              <div
                onDragOver={(event) =>
                  event.preventDefault()
                }
                onDrop={(event) => {
                  event.preventDefault();

                  handleFileSelection(
                    event.dataTransfer.files[0]
                  );
                }}
                className="mt-3 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center"
              >

                <UploadCloud
                  size={35}
                  className="mx-auto text-brand-secondary"
                />

                <p className="mt-3 text-sm font-semibold text-brand-dark">
                  Drag and drop your document
                </p>

                <button
                  type="button"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  className="mt-4 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
                >
                  Browse Files
                </button>

                <p className="mt-3 text-xs text-slate-400">
                  PDF, JPG or PNG · Maximum 5 MB
                </p>

              </div>
            )}

          </section>

          <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">

            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) =>
                setConfirmed(event.target.checked)
              }
              className="mt-1 h-4 w-4 shrink-0 accent-emerald-700"
            />

            <span className="text-sm leading-6 text-slate-600">
              I confirm that the submitted document
              and information are accurate and genuine.
            </span>

          </label>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={20}
                className="shrink-0"
              />

              {error}
            </div>
          )}

        </fieldset>

        <footer className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-white p-6">

          <button
            type="button"
            disabled={submitting}
            onClick={handleClose}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              submitting || !confirmed || !file
            }
            className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {submitting ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <ShieldCheck size={18} />
            )}

            {submitting
              ? "Submitting..."
              : "Submit for Verification"}
          </button>

        </footer>

      </form>

    </dialog>
  );
}
