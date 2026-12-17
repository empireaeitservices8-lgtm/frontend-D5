
"use client";

import {
  FileCheck2,
  Building2,
  CalendarDays,
  Eye,
  Download,
  Trash2,
  RefreshCw,
  AlertCircle,
  Hash,
} from "lucide-react";

import {
  credentialTypes,
  verificationStatuses,
  type Credential,
} from "@/types/credential";

import { formatFileSize } from "@/types/resume";

interface CredentialCardProps {
  credential: Credential;
  onDelete: (credential: Credential) => void;
  onResubmit: (credential: Credential) => void;
  onDownload?: (credential: Credential, preview?: boolean) => void;
}

function formatDate(value: string) {
  if (!value) return "Not applicable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

export default function CredentialCard({
  credential,
  onDelete,
  onResubmit,
  onDownload,
}: CredentialCardProps) {
  const status =
    verificationStatuses[credential.status];

  const canDelete = [
    "PENDING",
    "REJECTED",
  ].includes(credential.status);

  const canResubmit = [
    "REJECTED",
    "EXPIRED",
  ].includes(credential.status);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm">

      <div className="flex items-start gap-3">

        <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
          <FileCheck2 size={26} />
        </div>

        <div className="min-w-0 flex-1">

          <p className="text-xs font-medium text-brand-secondary">
            {credentialTypes[credential.type]}
          </p>

          <h3 className="mt-1 break-words font-semibold text-brand-dark">
            {credential.title}
          </h3>

          <div
            className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
          >
            {status.label}
          </div>

        </div>

      </div>

      <div className="mt-5 space-y-3 text-xs leading-6 text-slate-600">

        <div className="flex items-start gap-2">

          <Building2
            size={17}
            className="mt-1 shrink-0 text-slate-400"
          />

          <div>
            <p className="text-slate-400">
              Issuing Authority
            </p>

            <p className="break-words font-medium">
              {credential.issuingAuthority}
            </p>
          </div>

        </div>

        {credential.registrationNumber && (
          <div className="flex items-start gap-2">

            <Hash
              size={17}
              className="mt-1 shrink-0 text-slate-400"
            />

            <div>
              <p className="text-slate-400">
                Registration / Certificate Number
              </p>

              <p className="break-all font-medium">
                {credential.registrationNumber}
              </p>
            </div>

          </div>
        )}

        <div className="grid grid-cols-2 gap-3">

          <div className="flex items-start gap-2">

            <CalendarDays
              size={17}
              className="mt-1 shrink-0 text-slate-400"
            />

            <div>
              <p className="text-slate-400">
                Issue Date
              </p>

              <p className="font-medium">
                {formatDate(credential.issueDate)}
              </p>
            </div>

          </div>

          <div>
            <p className="text-slate-400">
              Expiry Date
            </p>

            <p className="font-medium">
              {formatDate(credential.expiryDate)}
            </p>
          </div>

        </div>

      </div>

      {credential.status === "REJECTED" && (
        <div className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-4 text-xs leading-6 text-red-700">

          <AlertCircle
            size={18}
            className="mt-1 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Rejection Reason
            </p>

            <p className="mt-1">
              {credential.rejectionReason ||
                "No rejection reason provided."}
            </p>
          </div>

        </div>
      )}

      {credential.status === "EXPIRED" && (
        <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-6 text-amber-700">
          This credential has expired. Please submit
          an updated valid document.
        </div>
      )}

      <div className="mt-5 rounded-xl bg-slate-50 p-3">

        <p className="truncate text-xs font-medium text-slate-600">
          {credential.fileName}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {formatFileSize(credential.fileSize)}
        </p>

      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">

        {onDownload ? (
          <>
            <button
              type="button"
              onClick={() => onDownload(credential, true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Eye size={17} />
              Preview
            </button>

            <button
              type="button"
              onClick={() => onDownload(credential, false)}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Download size={17} />
              Download
            </button>
          </>
        ) : (
          <>
            <a
              href={credential.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Eye size={17} />
              Preview
            </a>

            <a
              href={credential.fileUrl}
              download={credential.fileName}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Download size={17} />
              Download
            </a>
          </>
        )}

      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

        <p className="text-xs text-slate-400">
          Submitted:{" "}
          {formatDate(credential.submittedAt)}
        </p>

        <div className="flex items-center gap-3">

          {canResubmit && (
            <button
              type="button"
              onClick={() =>
                onResubmit(credential)
              }
              className="flex items-center gap-1.5 text-xs font-semibold text-brand-secondary"
            >
              <RefreshCw size={15} />
              Resubmit
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              aria-label={`Delete ${credential.title}`}
              onClick={() =>
                onDelete(credential)
              }
              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
            >
              <Trash2 size={17} />
            </button>
          )}

        </div>

      </div>

    </article>
  );
}
