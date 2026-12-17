
"use client";

import {
  FileText,
  Eye,
  Download,
  Pencil,
  Trash2,
  Star,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

import {
  formatFileSize,
  type Resume,
} from "@/types/resume";

interface ResumeCardProps {
  resume: Resume;
  onRename: (resume: Resume) => void;
  onDelete: (resume: Resume) => void;
  onSetDefault: (resumeId: string) => void;
  onDownload?: (resume: Resume, preview?: boolean) => void;
}

export default function ResumeCard({
  resume,
  onRename,
  onDelete,
  onSetDefault,
  onDownload,
}: ResumeCardProps) {
  const uploadedDate = new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(new Date(resume.uploadedAt));

  return (
    <article
      className={`rounded-2xl border bg-white p-5 transition-all hover:shadow-sm ${
        resume.isDefault
          ? "border-emerald-300"
          : "border-slate-200"
      }`}
    >
      {/* Resume Information */}

      <div className="flex items-start gap-4">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <FileText size={28} />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="break-words text-base font-semibold text-brand-dark">
            {resume.name}
          </h3>

          <p
            title={resume.fileName}
            className="mt-1 truncate text-xs text-slate-500"
          >
            {resume.fileName}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            PDF · {formatFileSize(resume.fileSize)}
          </p>

        </div>

      </div>

      {/* Default Badge */}

      {resume.isDefault && (
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={14} />
          Default Resume
        </div>
      )}

      {/* Uploaded Date */}

      <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
        <CalendarDays size={16} />
        Uploaded on {uploadedDate}
      </div>

      {/* Primary Actions */}

      <div className="mt-5 grid grid-cols-2 gap-3">

        <button
          type="button"
          onClick={() => onDownload?.(resume, true)}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Eye size={17} />
          Preview
        </button>

        <button
          type="button"
          onClick={() => onDownload?.(resume, false)}
          className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-3 py-3 text-xs font-semibold text-white hover:bg-brand-secondary"
        >
          <Download size={17} />
          Download
        </button>

      </div>

      {/* Secondary Actions */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

        {!resume.isDefault ? (
          <button
            type="button"
            onClick={() => onSetDefault(resume.id)}
            className="flex items-center gap-1.5 text-xs font-semibold text-brand-secondary hover:underline"
          >
            <Star size={15} />
            Set as Default
          </button>
        ) : (
          <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <Star size={15} fill="currentColor" />
            Preferred Resume
          </span>
        )}

        <div className="flex items-center gap-2">

          <button
            type="button"
            aria-label={`Rename ${resume.name}`}
            title="Rename resume"
            onClick={() => onRename(resume)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            aria-label={`Delete ${resume.name}`}
            title="Delete resume"
            onClick={() => onDelete(resume)}
            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
          >
            <Trash2 size={17} />
          </button>

        </div>

      </div>
    </article>
  );
}
