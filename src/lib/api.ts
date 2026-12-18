const fallbackApiUrl =
  process.env.NODE_ENV === "production"
    ? "/api/v1"
    : "http://localhost:5006/api/v1";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || fallbackApiUrl
).replace(/\/+$/, "");

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const TOTAL_REQUEST_TIMEOUT_MS = 45_000;
const PER_ATTEMPT_TIMEOUT_MS = 18_000;
const RETRYABLE_METHODS = new Set(["GET", "HEAD"]);
const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const RETRY_DELAYS_MS = [600, 1400];

function waitWithSignal(ms: number, signal?: AbortSignal | null): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new ApiError("Request was cancelled.", 0));
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(new ApiError("Request was cancelled.", 0));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const externalSignal = options.signal;
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      throw new ApiError("Request was cancelled.", 0);
    }
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, Math.max(500, timeoutMs));

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new ApiError(
        "The server is taking too long to respond. Please try again.",
        408
      );
    }
    if (externalSignal?.aborted) {
      throw new ApiError("Request was cancelled.", 0);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

async function executeFetchWithRetries(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const method = (options.method || "GET").toUpperCase();
  const canRetry = RETRYABLE_METHODS.has(method);
  const maxAttempts = canRetry ? RETRY_DELAYS_MS.length + 1 : 1;
  const deadline = Date.now() + TOTAL_REQUEST_TIMEOUT_MS;

  let response: Response | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      throw new ApiError(
        "The server is taking too long to respond. Please try again.",
        408
      );
    }

    const attemptTimeoutMs = canRetry
      ? Math.min(PER_ATTEMPT_TIMEOUT_MS, remainingMs)
      : remainingMs;

    try {
      response = await fetchWithTimeout(
        `${API_URL}${endpoint}`,
        {
          ...options,
          credentials: "include",
          cache: "no-store",
        },
        attemptTimeoutMs
      );

      if (
        canRetry &&
        RETRYABLE_STATUSES.has(response.status) &&
        attempt < maxAttempts - 1
      ) {
        const delayMs = RETRY_DELAYS_MS[attempt];
        if (Date.now() + delayMs >= deadline) {
          break;
        }
        await waitWithSignal(delayMs, options.signal);
        continue;
      }

      break;
    } catch (err) {
      if (err instanceof ApiError) {
        // Retry per-attempt timeout ONLY for idempotent reads if total deadline remains
        const isRetryableTimeout =
          canRetry &&
          err.status === 408 &&
          attempt < maxAttempts - 1 &&
          Date.now() + RETRY_DELAYS_MS[attempt] < deadline;
        if (isRetryableTimeout) {
          await waitWithSignal(RETRY_DELAYS_MS[attempt], options.signal);
          continue;
        }
        throw err;
      }

      if (
        canRetry &&
        attempt < maxAttempts - 1 &&
        Date.now() + RETRY_DELAYS_MS[attempt] < deadline
      ) {
        await waitWithSignal(RETRY_DELAYS_MS[attempt], options.signal);
        continue;
      }

      throw new ApiError(
        "Unable to connect to the server. Please try again.",
        0
      );
    }
  }

  if (!response) {
    throw new ApiError(
      "Unable to connect to the server. Please try again.",
      0
    );
  }

  return response;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await executeFetchWithRetries(endpoint, {
    ...options,
    headers,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new ApiError(
      result?.message || "Something went wrong. Please try again.",
      response.status
    );
  }

  return result as ApiResponse<T>;
}

export async function apiDownloadBlob(
  endpoint: string,
  fallbackErrorMessage: string,
  signal?: AbortSignal
): Promise<Blob> {
  const response = await executeFetchWithRetries(endpoint, {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new ApiError(
      result?.message || fallbackErrorMessage,
      response.status
    );
  }

  return response.blob();
}
