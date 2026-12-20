import { authClient } from "@/lib/auth-client";

const FALLBACK_API_URL = "http://localhost:5001";
const API_PREFIX = "/api/v1";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || FALLBACK_API_URL).replace(
  /\/+$/,
  ""
);

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export class ApiError extends Error {
  readonly status: number;
  readonly payload?: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiRequestOptions
  extends Omit<RequestInit, "body" | "headers"> {
  /** JSON body or FormData. FormData uploads keep the browser-generated multipart Content-Type. */
  body?: unknown;
  headers?: HeadersInit;
  /** Set to false for public endpoints. Defaults to true (sends a fresh Better Auth JWT). */
  auth?: boolean;
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const baseUrl = API_BASE_URL.endsWith(API_PREFIX)
    ? API_BASE_URL
    : `${API_BASE_URL}${API_PREFIX}`;

  return `${baseUrl}${normalizedPath}`;
}

/**
 * Requests a fresh short-lived JWT from Better Auth for each authenticated call.
 * Tokens are kept in memory for the duration of the request only.
 */
async function getAuthToken(): Promise<string> {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    throw new ApiError("You must be signed in to continue", 401, error);
  }

  return data.token;
}

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = (payload as { message?: unknown }).message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }

  const text = await response.text();
  return text || undefined;
}

/**
 * Performs a request against the GreenBasket API.
 *
 * - Authenticated by default: obtains a fresh JWT via `authClient.token()` and
 *   sends `Authorization: Bearer <token>`.
 * - JSON bodies are serialized automatically with `Content-Type: application/json`.
 * - FormData bodies are sent as-is so the runtime sets the multipart boundary.
 * - Non-2xx responses throw `ApiError` with the backend `message` and status.
 * - Resolves with the `data` field of the backend `{ success, message, data }` envelope.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, headers: customHeaders, auth = true, ...init } = options;
  const headers = new Headers(customHeaders);

  headers.set("Accept", "application/json");

  if (auth) {
    const token = await getAuthToken();
    headers.set("Authorization", `Bearer ${token}`);
  }

  let requestBody: BodyInit | undefined;

  if (body !== undefined && body !== null) {
    if (isFormData(body)) {
      headers.delete("Content-Type");
      requestBody = body;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      requestBody = JSON.stringify(body);
    }
  }

  let response: Response;

  try {
    response = await fetch(buildUrl(path), {
      ...init,
      headers,
      body: requestBody,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      "Unable to reach the GreenBasket server. Please try again.",
      0
    );
  }

  const payload = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(payload, response.statusText || "Request failed"),
      response.status,
      payload
    );
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as ApiResponse<T>).data as T;
  }

  return payload as T;
}

export function apiGet<T>(
  path: string,
  options: Omit<ApiRequestOptions, "method" | "body"> = {}
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "GET" });
}

export function apiPost<T>(
  path: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, "method" | "body"> = {}
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "POST", body });
}

export function apiPut<T>(
  path: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, "method" | "body"> = {}
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "PUT", body });
}

export function apiPatch<T>(
  path: string,
  body?: unknown,
  options: Omit<ApiRequestOptions, "method" | "body"> = {}
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "PATCH", body });
}

export function apiDelete<T>(
  path: string,
  options: Omit<ApiRequestOptions, "method" | "body"> = {}
): Promise<T> {
  return apiRequest<T>(path, { ...options, method: "DELETE" });
}
