
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import {
  ALLOWED_CREDENTIAL_FILE_TYPES,
  MAX_CREDENTIAL_FILE_SIZE,
  MAX_CREDENTIALS,
  type Credential,
  type CredentialPayload,
} from "@/types/credential";

interface DemoCredentialContextType {
  credentials: Credential[];

  submitCredential: (
    payload: CredentialPayload
  ) => Promise<void>;

  resubmitCredential: (
    credentialId: string,
    payload: CredentialPayload
  ) => Promise<void>;

  deleteCredential: (
    credentialId: string
  ) => void;
}

const DemoCredentialContext =
  createContext<DemoCredentialContextType | null>(
    null
  );

function validateCredential(
  payload: CredentialPayload
) {
  if (
    !payload.title.trim() ||
    !payload.issuingAuthority.trim() ||
    !payload.issueDate
  ) {
    throw new Error(
      "Complete all required credential fields."
    );
  }

  if (
    payload.title.trim().length > 150 ||
    payload.issuingAuthority.trim().length > 150 ||
    payload.registrationNumber.trim().length > 100
  ) {
    throw new Error(
      "One or more fields exceed the allowed length."
    );
  }

  const today = new Date().toLocaleDateString(
    "en-CA",
    { timeZone: "Asia/Kolkata" }
  );

  if (payload.issueDate > today) {
    throw new Error(
      "Issue date cannot be in the future."
    );
  }

  if (
    payload.expiryDate &&
    payload.expiryDate < payload.issueDate
  ) {
    throw new Error(
      "Expiry date cannot be before the issue date."
    );
  }

  const requiresRegistration = [
    "MEDICAL_COUNCIL_REGISTRATION",
    "NURSING_COUNCIL_REGISTRATION",
    "PROFESSIONAL_LICENSE",
  ].includes(payload.type);

  if (
    requiresRegistration &&
    !payload.registrationNumber.trim()
  ) {
    throw new Error(
      "Registration or licence number is required."
    );
  }

  if (
    !ALLOWED_CREDENTIAL_FILE_TYPES.includes(
      payload.file.type
    )
  ) {
    throw new Error(
      "Only PDF, JPG and PNG files are allowed."
    );
  }

  if (payload.file.size === 0) {
    throw new Error("The selected file is empty.");
  }

  if (
    payload.file.size > MAX_CREDENTIAL_FILE_SIZE
  ) {
    throw new Error(
      "Document size must not exceed 5 MB."
    );
  }
}

export function DemoCredentialProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [credentials, setCredentials] =
    useState<Credential[]>([]);

  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = objectUrls.current;

    return () => {
      urls.forEach((url) =>
        URL.revokeObjectURL(url)
      );

      urls.clear();
    };
  }, []);

  function createFileUrl(file: File) {
    const url = URL.createObjectURL(file);

    objectUrls.current.add(url);

    return url;
  }

  function releaseFileUrl(url: string) {
    URL.revokeObjectURL(url);
    objectUrls.current.delete(url);
  }

  async function submitCredential(
    payload: CredentialPayload
  ) {
    validateCredential(payload);

    if (credentials.length >= MAX_CREDENTIALS) {
      throw new Error(
        `You can submit a maximum of ${MAX_CREDENTIALS} credentials.`
      );
    }

    const now = new Date().toISOString();

    const credential: Credential = {
      id: crypto.randomUUID(),
      type: payload.type,
      title: payload.title.trim(),
      issuingAuthority:
        payload.issuingAuthority.trim(),
      registrationNumber:
        payload.registrationNumber.trim(),
      issueDate: payload.issueDate,
      expiryDate: payload.expiryDate,
      fileName: payload.file.name,
      fileSize: payload.file.size,
      mimeType: payload.file.type,
      fileUrl: createFileUrl(payload.file),
      status: "PENDING",
      submittedAt: now,
      updatedAt: now,
    };

    setCredentials((previous) => [
      credential,
      ...previous,
    ]);
  }

  async function resubmitCredential(
    credentialId: string,
    payload: CredentialPayload
  ) {
    const existing = credentials.find(
      (item) => item.id === credentialId
    );

    if (!existing) {
      throw new Error("Credential not found.");
    }

    if (
      existing.status !== "REJECTED" &&
      existing.status !== "EXPIRED"
    ) {
      throw new Error(
        "Only rejected or expired credentials can be resubmitted."
      );
    }

    validateCredential(payload);

    const now = new Date().toISOString();

    const updated: Credential = {
      ...existing,
      type: payload.type,
      title: payload.title.trim(),
      issuingAuthority:
        payload.issuingAuthority.trim(),
      registrationNumber:
        payload.registrationNumber.trim(),
      issueDate: payload.issueDate,
      expiryDate: payload.expiryDate,
      fileName: payload.file.name,
      fileSize: payload.file.size,
      mimeType: payload.file.type,
      fileUrl: createFileUrl(payload.file),
      status: "PENDING",
      rejectionReason: undefined,
      verifiedAt: undefined,
      submittedAt: now,
      updatedAt: now,
    };

    releaseFileUrl(existing.fileUrl);

    setCredentials((previous) =>
      previous.map((item) =>
        item.id === credentialId
          ? updated
          : item
      )
    );
  }

  function deleteCredential(
    credentialId: string
  ) {
    const existing = credentials.find(
      (item) => item.id === credentialId
    );

    if (!existing) {
      throw new Error("Credential not found.");
    }

    if (
      existing.status !== "PENDING" &&
      existing.status !== "REJECTED"
    ) {
      throw new Error(
        "This credential cannot be deleted."
      );
    }

    releaseFileUrl(existing.fileUrl);

    setCredentials((previous) =>
      previous.filter(
        (item) => item.id !== credentialId
      )
    );
  }

  return (
    <DemoCredentialContext.Provider
      value={{
        credentials,
        submitCredential,
        resubmitCredential,
        deleteCredential,
      }}
    >
      {children}
    </DemoCredentialContext.Provider>
  );
}

export function useDemoCredential() {
  const context = useContext(
    DemoCredentialContext
  );

  if (!context) {
    throw new Error(
      "useDemoCredential must be used inside DemoCredentialProvider."
    );
  }

  return context;
}
