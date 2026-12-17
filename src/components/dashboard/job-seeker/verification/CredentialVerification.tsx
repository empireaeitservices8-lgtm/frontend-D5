
"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  ShieldCheck,
  ShieldAlert,
  FileCheck2,
  Files,
  Clock3,
  Plus,
  Search,
  Info,
  CheckCircle2,
  AlertCircle,
  X,
  UploadCloud,
  ClipboardCheck,
  BadgeCheck,
} from "lucide-react";

import { credentialService } from "@/services/credentialService";

import {
  credentialTypes,
  verificationStatuses,
  getCredentialStatus,
  MAX_CREDENTIALS,
  type Credential,
  type CredentialPayload,
  type CredentialType,
  type VerificationStatus,
} from "@/types/credential";

import CredentialCard from "./CredentialCard";
import CredentialForm from "./CredentialForm";

export default function CredentialVerification() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loadingCredentials, setLoadingCredentials] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadCredentials() {
    try {
      setLoadingCredentials(true);
      const res = await credentialService.getCredentials({ limit: 50 });
      setCredentials(res.data.credentials);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load credentials."
      );
    } finally {
      setLoadingCredentials(false);
    }
  }

  useEffect(() => {
    const id = window.setTimeout(() => void loadCredentials(), 0);
    return () => window.clearTimeout(id);
  }, []);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<VerificationStatus | "ALL">("ALL");

  const [typeFilter, setTypeFilter] =
    useState<CredentialType | "ALL">("ALL");

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingCredential, setEditingCredential] =
    useState<Credential | undefined>();

  const [today, setToday] = useState("");

  useEffect(() => {
    function updateToday() {
      setToday(
        new Date().toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        })
      );
    }

    const timeout = window.setTimeout(
      updateToday,
      0
    );

    const interval = window.setInterval(
      updateToday,
      60_000
    );

    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  const currentCredentials = credentials.map(
    (credential) => ({
      ...credential,
      status: today
        ? getCredentialStatus(credential, today)
        : credential.status,
    })
  );

  const verifiedCount =
    currentCredentials.filter(
      (item) => item.status === "VERIFIED"
    ).length;

  const pendingCount =
    currentCredentials.filter(
      (item) =>
        item.status === "PENDING" ||
        item.status === "UNDER_REVIEW"
    ).length;

  const actionRequiredCount =
    currentCredentials.filter(
      (item) =>
        item.status === "REJECTED" ||
        item.status === "EXPIRED"
    ).length;

  const filteredCredentials =
    currentCredentials.filter((credential) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        [
          credential.title,
          credential.issuingAuthority,
          credential.registrationNumber,
        ].some((value) =>
          value.toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "ALL" ||
        credential.status === statusFilter;

      const matchesType =
        typeFilter === "ALL" ||
        credential.type === typeFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType
      );
    });

  function openNewCredential() {
    setEditingCredential(undefined);
    setFormOpen(true);
    setError("");
  }

  function openResubmit(
    credential: Credential
  ) {
    setEditingCredential(credential);
    setFormOpen(true);
    setError("");
  }

  function closeForm() {
    setFormOpen(false);
    setEditingCredential(undefined);
  }

  async function handleSubmit(
    payload: CredentialPayload
  ) {
    if (editingCredential) {
      await credentialService.resubmitCredential(
        editingCredential.id,
        payload
      );

      setMessage(
        "Credential resubmitted for verification."
      );
    } else {
      await credentialService.submitCredential(payload);

      setMessage(
        "Credential submitted successfully."
      );
    }

    await loadCredentials();
    setError("");
  }

  async function handleDelete(
    credential: Credential
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${credential.title}"?`
    );

    if (!confirmed) return;

    try {
      await credentialService.deleteCredential(credential.id);
      await loadCredentials();

      setMessage(
        "Credential deleted successfully."
      );

      setError("");
    } catch (err) {
      setMessage("");

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete credential."
      );
    }
  }

  async function handleDownload(
    credential: Credential,
    preview = false
  ) {
    try {
      const blob = await credentialService.downloadCredential(credential.id);
      const url = URL.createObjectURL(blob);
      if (preview) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = credential.fileName || credential.title;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to access credential document."
      );
    }
  }

  const stats = [
    {
      label: "Total Credentials",
      value: credentials.length,
      icon: Files,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Pending / Under Review",
      value: pendingCount,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Verified Credentials",
      value: verifiedCount,
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Action Required",
      value: actionRequiredCount,
      icon: ShieldAlert,
      color: "bg-red-50 text-red-700",
    },
  ];

  const verificationSteps = [
    {
      icon: UploadCloud,
      title: "Submit Documents",
      description:
        "Upload your professional qualifications and registrations.",
    },
    {
      icon: ClipboardCheck,
      title: "Document Review",
      description:
        "The verification team reviews your submitted information.",
    },
    {
      icon: BadgeCheck,
      title: "Verification Result",
      description:
        "Receive an approval or a request to correct your documents.",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-semibold tracking-tight text-brand-dark">
            Credential Verification
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and verify your professional healthcare credentials.
          </p>

        </div>

        <button
          type="button"
          disabled={
            credentials.length >= MAX_CREDENTIALS
          }
          onClick={openNewCredential}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
        >
          <Plus size={19} />
          Add Credential
        </button>

      </div>

      {/* Banner */}

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064e3b] to-[#047857] p-7 text-white sm:p-9">

        <ShieldCheck
          size={240}
          strokeWidth={0.8}
          className="pointer-events-none absolute -bottom-10 -right-5 text-white/10"
        />

        <div className="relative max-w-2xl">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <ShieldCheck size={26} />
          </div>

          <h2 className="mt-5 text-2xl font-semibold sm:text-3xl">
            Build trust with verified credentials
          </h2>

          <p className="mt-3 text-sm leading-7 text-emerald-100">
            Demonstrate your professional qualifications
            and help healthcare employers make informed
            recruitment decisions.
          </p>

          <button
            type="button"
            disabled={
              credentials.length >= MAX_CREDENTIALS
            }
            onClick={openNewCredential}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-primary disabled:opacity-50"
          >
            <UploadCloud size={19} />
            Submit Documents
          </button>

        </div>

      </section>

      {/* Verification Notice */}

      <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

        <Info
          size={20}
          className="mt-0.5 shrink-0 text-emerald-700"
        />

        <p className="text-xs leading-6 text-emerald-800">
          Submitted documents are securely stored on the server and
          accessible only to you and authorized verification reviewers.
        </p>

      </div>

      {/* Messages */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
        >

          <CheckCircle2 size={20} />

          <span className="flex-1">
            {message}
          </span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>

        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >

          <AlertCircle size={20} />

          <span className="flex-1">
            {error}
          </span>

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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={23} />
              </div>

              <p className="mt-4 text-xs font-medium text-slate-500">
                {stat.label}
              </p>

              <p className="mt-2 text-2xl font-semibold text-brand-dark">
                {stat.value}
              </p>

            </div>
          );
        })}

      </section>

      {/* Verification Workflow */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <h2 className="text-lg font-semibold text-brand-dark">
          How Verification Works
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">

          {verificationSteps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.title}>

                <div className="flex items-center gap-3">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
                    <Icon size={25} />
                  </div>

                  <span className="text-xs font-semibold text-slate-400">
                    STEP {index + 1}
                  </span>

                </div>

                <h3 className="mt-4 text-sm font-semibold text-brand-dark">
                  {step.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {step.description}
                </p>

              </div>
            );
          })}

        </div>

      </section>

      {/* Credentials and Filters */}

      <section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-xl font-semibold text-brand-dark">
            My Credentials
          </h2>

          <p className="text-xs text-slate-500">
            {credentials.length}/{MAX_CREDENTIALS}
            {" "}documents submitted
          </p>

        </div>

        <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:grid-cols-[1fr_220px_220px]">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              aria-label="Search credentials"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search credentials..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />

          </div>

          <select
            aria-label="Filter by verification status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as
                  | VerificationStatus
                  | "ALL"
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none"
          >

            <option value="ALL">
              All Statuses
            </option>

            {Object.entries(
              verificationStatuses
            ).map(([value, config]) => (
              <option key={value} value={value}>
                {config.label}
              </option>
            ))}

          </select>

          <select
            aria-label="Filter by credential type"
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(
                event.target.value as
                  | CredentialType
                  | "ALL"
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none"
          >

            <option value="ALL">
              All Credential Types
            </option>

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

        {loadingCredentials ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">
            Loading credentials...
          </div>
        ) : filteredCredentials.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

            {filteredCredentials.map(
              (credential) => (
                <CredentialCard
                  key={credential.id}
                  credential={credential}
                  onDelete={handleDelete}
                  onResubmit={openResubmit}
                  onDownload={handleDownload}
                />
              )
            )}

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-brand-secondary">
              <FileCheck2
                size={36}
                strokeWidth={1.5}
              />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-brand-dark">

              {credentials.length === 0
                ? "No credentials submitted yet"
                : "No matching credentials"}

            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">

              {credentials.length === 0
                ? "Submit your educational certificates, professional licences and registrations to begin the verification process."
                : "Try changing your search or selected filters."}

            </p>

            {credentials.length === 0 ? (
              <button
                type="button"
                onClick={openNewCredential}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
              >
                <Plus size={18} />
                Add First Credential
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setTypeFilter("ALL");
                }}
                className="mt-5 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-brand-secondary"
              >
                Clear Filters
              </button>
            )}

          </div>
        )}

      </section>

      {/* Document Guidelines */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-brand-secondary">
            <ShieldCheck size={23} />
          </div>

          <h2 className="font-semibold text-brand-dark">
            Document Submission Guidelines
          </h2>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">

          {[
            "Upload clear and readable documents.",
            "Ensure your name matches your professional profile.",
            "Provide accurate registration and certificate numbers.",
            "Include all relevant pages of the certificate.",
            "Use PDF, JPG or PNG files up to 5 MB.",
            "Keep professional registrations and licences updated.",
          ].map((guideline) => (
            <div
              key={guideline}
              className="flex items-start gap-3 text-sm leading-6 text-slate-600"
            >

              <CheckCircle2
                size={17}
                className="mt-1 shrink-0 text-brand-secondary"
              />

              {guideline}

            </div>
          ))}

        </div>

      </section>

      {formOpen && (
        <CredentialForm
          key={editingCredential?.id || "new"}
          credential={editingCredential}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}

    </div>
  );
}
