
export interface Resume {
  id: string;
  name: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl: string;
  fileAvailable?: boolean;
  availabilityStatus?: "AVAILABLE" | "MISSING" | "TEMPORARY_ERROR";
  isDefault: boolean;
  uploadedAt: string;
  updatedAt: string;
}

export interface UpdateResumePayload {
  name?: string;
  isDefault?: boolean;
}

export const RESUME_MAX_SIZE = 5 * 1024 * 1024;

export const MAX_RESUMES = 5;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
