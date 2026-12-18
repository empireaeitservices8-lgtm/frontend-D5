const PERSONAL_NAME_REGEX = /^[\p{L}]+(?:[\s'\u2019-][\p{L}]+)*$/u;
const DESIGNATION_CHARS_REGEX = /^[\p{L}\p{N}\s.,/&()'\u2019\-–—]+$/u;

export const NAME_VALIDATION_MESSAGE =
  "Enter a valid personal name using letters, spaces, hyphens, or apostrophes only.";

export const PHONE_VALIDATION_MESSAGE =
  "Enter a valid 10-digit Indian mobile number starting with 6–9, or a valid international number with + country code.";

export const DESIGNATION_VALIDATION_MESSAGE =
  "Enter a valid healthcare designation (e.g., Registered Nurse, Medical Officer). Numeric-only or symbol-only values are not allowed.";

export function normalizePersonalName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function isValidPersonalName(value: string): boolean {
  const normalized = normalizePersonalName(value);
  if (normalized.length < 2 || normalized.length > 150) return false;
  if (!PERSONAL_NAME_REGEX.test(normalized)) return false;
  const letters = normalized.match(/\p{L}/gu) ?? [];
  return letters.length >= 2;
}

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!/^[\d\s+()-]+$/.test(trimmed)) return false;

  const compact = trimmed.replace(/[\s()-]/g, "");
  if (compact.startsWith("+")) {
    if (compact.startsWith("+91")) {
      return /^\+91[6-9]\d{9}$/.test(compact);
    }
    return /^\+[1-9]\d{7,14}$/.test(compact);
  }

  return /^[6-9]\d{9}$/.test(compact);
}

export function isValidDesignation(value: string): boolean {
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length < 2 || trimmed.length > 150) return false;
  if (!DESIGNATION_CHARS_REGEX.test(trimmed)) return false;
  const letters = trimmed.match(/\p{L}/gu) ?? [];
  return letters.length >= 2;
}

