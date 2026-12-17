export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5001/api/v1"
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

  let response: Response;

  try {
    response = await fetch(
      `${API_URL}${endpoint}`,
      {
        ...options,
        headers,
        credentials: "include",
        cache: "no-store",
      }
    );
  } catch {
    throw new ApiError(
      "Unable to connect to the server. Please try again.",
      0
    );
  }

  const result = await response
    .json()
    .catch(() => null);

  if (!response.ok || !result?.success) {
    throw new ApiError(
      result?.message ||
        "Something went wrong. Please try again.",
      response.status
    );
  }

  return result as ApiResponse<T>;
}