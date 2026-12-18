"use client";

import { useState, type ReactNode } from "react";
import Image, { type ImageProps } from "next/image";

const CLOUDINARY_CLOUD_NAME = (
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "bvwrji7t"
).trim();

function isConfiguredOptimizedUrl(parsed: URL): boolean {
  if (parsed.protocol !== "https:") return false;
  if (parsed.hostname === "images.unsplash.com") return true;
  if (
    parsed.hostname === "res.cloudinary.com" &&
    parsed.pathname.startsWith(`/${CLOUDINARY_CLOUD_NAME}/image/upload/`)
  ) {
    return true;
  }
  return false;
}

function normalizeImageSrc(src?: string | null): {
  validSrc: string | null;
  requiresUnoptimized: boolean;
} {
  if (!src || typeof src !== "string") {
    return { validSrc: null, requiresUnoptimized: false };
  }

  const trimmed = src.trim();
  if (!trimmed) {
    return { validSrc: null, requiresUnoptimized: false };
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { validSrc: trimmed, requiresUnoptimized: false };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { validSrc: null, requiresUnoptimized: false };
    }
    return {
      validSrc: trimmed,
      requiresUnoptimized: !isConfiguredOptimizedUrl(parsed),
    };
  } catch {
    return { validSrc: null, requiresUnoptimized: false };
  }
}

interface SafeImageProps extends Omit<ImageProps, "src" | "onError"> {
  src?: string | null;
  fallbackSrc?: string;
  fallback?: ReactNode;
}

/**
 * Renders Next.js Image safely for dynamic/remote URLs without throwing runtime
 * Invalid src prop crashes or infinite onError loops.
 */
export default function SafeImage({
  src,
  fallbackSrc,
  fallback = null,
  alt,
  unoptimized,
  ...rest
}: SafeImageProps) {
  const [failedUrls, setFailedUrls] = useState<Record<string, true>>({});

  const primary = normalizeImageSrc(src);
  const secondary = normalizeImageSrc(fallbackSrc);

  const resolved =
    primary.validSrc && !failedUrls[primary.validSrc]
      ? primary
      : secondary.validSrc && !failedUrls[secondary.validSrc]
        ? secondary
        : null;

  if (!resolved?.validSrc) {
    return <>{fallback}</>;
  }

  const currentUrl = resolved.validSrc;

  return (
    <Image
      {...rest}
      src={currentUrl}
      alt={alt}
      unoptimized={unoptimized ?? resolved.requiresUnoptimized}
      onError={() =>
        setFailedUrls((prev) =>
          prev[currentUrl] ? prev : { ...prev, [currentUrl]: true }
        )
      }
    />
  );
}
