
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
  MAX_RESUMES,
  RESUME_MAX_SIZE,
  type Resume,
} from "@/types/resume";

interface DemoResumeContextType {
  resumes: Resume[];
  defaultResume: Resume | undefined;

  uploadResume: (
    file: File,
    name: string
  ) => Promise<void>;

  renameResume: (
    resumeId: string,
    name: string
  ) => void;

  setDefaultResume: (resumeId: string) => void;

  deleteResume: (resumeId: string) => void;
}

const DemoResumeContext =
  createContext<DemoResumeContextType | null>(null);

export function DemoResumeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [resumes, setResumes] = useState<Resume[]>([]);

  const objectUrls = useRef(new Set<string>());

  const defaultResume = resumes.find(
    (resume) => resume.isDefault
  );

  // Release temporary file URLs on unmount.

  useEffect(() => {
    const urls = objectUrls.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  async function uploadResume(
    file: File,
    name: string
  ) {
    if (resumes.length >= MAX_RESUMES) {
      throw new Error(
        `You can upload a maximum of ${MAX_RESUMES} resumes.`
      );
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      throw new Error("Only PDF files are allowed.");
    }

    if (file.size === 0) {
      throw new Error("The selected file is empty.");
    }

    if (file.size > RESUME_MAX_SIZE) {
      throw new Error(
        "Resume file size must not exceed 5 MB."
      );
    }

    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length > 100) {
      throw new Error(
        "Resume name must contain 1–100 characters."
      );
    }

    // Basic PDF signature validation.

    const signature = await file.slice(0, 5).text();

    if (signature !== "%PDF-") {
      throw new Error("The selected file is not a valid PDF.");
    }

    const fileUrl = URL.createObjectURL(file);

    objectUrls.current.add(fileUrl);

    const now = new Date().toISOString();

    const resume: Resume = {
      id: crypto.randomUUID(),
      name: trimmedName,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      fileUrl,
      isDefault: false,
      uploadedAt: now,
      updatedAt: now,
    };

    setResumes((previous) => [
      {
        ...resume,
        isDefault: previous.length === 0,
      },
      ...previous,
    ]);
  }

  function renameResume(
    resumeId: string,
    name: string
  ) {
    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length > 100) {
      throw new Error(
        "Resume name must contain 1–100 characters."
      );
    }

    const now = new Date().toISOString();

    setResumes((previous) =>
      previous.map((resume) =>
        resume.id === resumeId
          ? {
              ...resume,
              name: trimmedName,
              updatedAt: now,
            }
          : resume
      )
    );
  }

  function setDefaultResume(resumeId: string) {
    if (!resumes.some((item) => item.id === resumeId)) {
      return;
    }

    setResumes((previous) =>
      previous.map((resume) => ({
        ...resume,
        isDefault: resume.id === resumeId,
      }))
    );
  }

  function deleteResume(resumeId: string) {
    const selected = resumes.find(
      (resume) => resume.id === resumeId
    );

    if (!selected) return;

    URL.revokeObjectURL(selected.fileUrl);

    objectUrls.current.delete(selected.fileUrl);

    setResumes((previous) => {
      const remaining = previous.filter(
        (resume) => resume.id !== resumeId
      );

      if (
        remaining.length > 0 &&
        !remaining.some((resume) => resume.isDefault)
      ) {
        return remaining.map((resume, index) => ({
          ...resume,
          isDefault: index === 0,
        }));
      }

      return remaining;
    });
  }

  return (
    <DemoResumeContext.Provider
      value={{
        resumes,
        defaultResume,
        uploadResume,
        renameResume,
        setDefaultResume,
        deleteResume,
      }}
    >
      {children}
    </DemoResumeContext.Provider>
  );
}

export function useDemoResume() {
  const context = useContext(DemoResumeContext);

  if (!context) {
    throw new Error(
      "useDemoResume must be used inside DemoResumeProvider."
    );
  }

  return context;
}
