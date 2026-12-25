export type ApiError = {
  status: number;
  message: string;
  code?: string;
  details?: unknown;
};

export class ApiClientError extends Error implements ApiError {
  status: number;
  code?: string;
  details?: unknown;

  constructor({ status, message, code, details }: ApiError) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type JwtClaims = {
  sub?: string;
  role?: string;
  exp?: number;
};

let inMemoryAccessToken: string | null = null;
let inflightRefresh: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function clearAccessToken(): void {
  inMemoryAccessToken = null;
}

export function decodeJwtClaims(token: string): JwtClaims | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json =
      typeof window !== "undefined"
        ? window.atob(padded)
        : Buffer.from(padded, "base64").toString("utf-8");
    return JSON.parse(json) as JwtClaims;
  } catch {
    return null;
  }
}

function getBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) return "";
  return configured.replace(/\/+$/, "");
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const base = getBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const params = new URLSearchParams();

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    }
  }

  const qs = params.toString();
  return `${base}${normalizedPath}${qs ? `?${qs}` : ""}`;
}

async function parseErrorResponse(res: Response): Promise<ApiClientError> {
  const contentType = res.headers.get("content-type") ?? "";
  let message = `Permintaan gagal (${res.status})`;
  let code: string | undefined;
  let details: unknown;

  try {
    if (contentType.includes("application/json")) {
      const payload = (await res.json()) as {
        message?: string;
        error?:
          | string
          | {
              code?: string;
              message?: string;
              details?: unknown;
            };
        missing_columns?: string[];
      };

      if (typeof payload.error === "string") {
        message = payload.error;
      } else if (payload.error && typeof payload.error === "object") {
        code = payload.error.code;
        message = payload.error.message || message;
        details = payload.error.details;
      } else if (
        typeof payload.message === "string" &&
        payload.message.trim()
      ) {
        message = payload.message.trim();
      }

      if (payload.missing_columns) {
        details = payload.missing_columns;
      }
    } else {
      const text = (await res.text()).trim();
      if (text) message = text;
    }
  } catch {
    // Keep default error message when response body cannot be parsed.
  }

  return new ApiClientError({ status: res.status, message, code, details });
}

export async function refreshAccessToken(): Promise<string | null> {
  if (inflightRefresh) return inflightRefresh;

  inflightRefresh = (async () => {
    try {
      const res = await fetch(buildUrl("/auth/refresh"), {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) {
        clearAccessToken();
        return null;
      }

      const token = (await res.text()).trim();
      if (!token) {
        clearAccessToken();
        return null;
      }

      setAccessToken(token);
      return token;
    } catch {
      clearAccessToken();
      return null;
    } finally {
      inflightRefresh = null;
    }
  })();

  return inflightRefresh;
}

type RequestOptions = {
  auth?: boolean;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: HeadersInit;
  signal?: AbortSignal;
};

async function executeRequest(
  method: string,
  path: string,
  body: BodyInit | undefined,
  options: RequestOptions = {},
  isJsonBody = false,
): Promise<Response> {
  const headers = new Headers(options.headers);
  if (isJsonBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (options.auth) {
    let token = getAccessToken();
    if (!token) {
      token = await refreshAccessToken();
    }
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const url = buildUrl(path, options.query);
  let res = await fetch(url, {
    method,
    headers,
    body,
    credentials: "include",
    signal: options.signal,
  });

  if (options.auth && (res.status === 401 || res.status === 403)) {
    const cloned = res.clone();
    const err = await parseErrorResponse(cloned);
    const shouldRetryWithRefresh =
      res.status === 401 ||
      err.code === "token_expired" ||
      err.code === "token_invalid" ||
      err.code === "header_invalid";

    if (shouldRetryWithRefresh) {
      const nextToken = await refreshAccessToken();
      if (nextToken) {
        headers.set("Authorization", `Bearer ${nextToken}`);
        res = await fetch(url, {
          method,
          headers,
          body,
          credentials: "include",
          signal: options.signal,
        });
      }
    }
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return res;
}

export const apiClient = {
  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    const res = await executeRequest("GET", path, undefined, options);
    return (await res.json()) as T;
  },

  async post<T>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    const serialized = body !== undefined ? JSON.stringify(body) : undefined;
    const res = await executeRequest("POST", path, serialized, options, true);
    if (res.status === 204 || res.headers.get("content-length") === "0") {
      return undefined as T;
    }
    const text = await res.text();
    return (text ? JSON.parse(text) : undefined) as T;
  },

  async postText(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<string> {
    const serialized = body !== undefined ? JSON.stringify(body) : undefined;
    const res = await executeRequest("POST", path, serialized, options, true);
    return (await res.text()).trim();
  },

  async patch<T>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    const serialized = body !== undefined ? JSON.stringify(body) : undefined;
    const res = await executeRequest("PATCH", path, serialized, options, true);
    return (await res.json()) as T;
  },

  async delete<T = void>(path: string, options?: RequestOptions): Promise<T> {
    const res = await executeRequest("DELETE", path, undefined, options);
    const text = await res.text();
    return (text ? JSON.parse(text) : undefined) as T;
  },

  async postFormData<T>(
    path: string,
    formData: FormData,
    options?: RequestOptions,
  ): Promise<T> {
    const res = await executeRequest("POST", path, formData, options, false);
    return (await res.json()) as T;
  },
};
