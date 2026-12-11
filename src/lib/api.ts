/**
 * API client for the Axi account service.
 *
 * All calls go to the tRPC router under /api/trpc on the same origin, or to
 * VITE_API_URL when the API runs on a separate host. The session token is kept
 * in local storage and sent in the x-local-auth-token header. The client never
 * invents account data: every value below comes from the server.
 */
const rawBase = import.meta.env.VITE_API_URL as string | undefined;
export const apiBase = rawBase ? rawBase.replace(/\/+$/, "") : "";

export type ApiFailure = {
  ok: false;
  reason: "not-configured" | "network" | "http";
  message: string;
  status?: number;
};

export type ApiSuccess<T> = { ok: true; data: T };
export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

const TOKEN_KEY = "axi.session.token";

export function getAuthToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage blocked */
  }
}

type Envelope<T> = {
  result?: { data?: { json?: T } };
  error?: { json?: { message?: string; data?: { code?: string } } };
};

async function call<T>(path: string, input: unknown, method: "GET" | "POST"): Promise<ApiResult<T>> {
  const token = getAuthToken();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers["x-local-auth-token"] = token;

  let url = `${apiBase}/api/trpc/${path}`;
  const init: RequestInit = { method, headers };

  if (method === "GET") {
    if (input !== undefined) {
      url += `?input=${encodeURIComponent(JSON.stringify({ json: input }))}`;
    }
  } else {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify({ json: input ?? null });
  }

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    return {
      ok: false,
      reason: "network",
      message: "Could not reach the account service. Check the connection and try again.",
    };
  }

  let payload: Envelope<T> | null = null;
  try {
    payload = (await response.json()) as Envelope<T>;
  } catch {
    return {
      ok: false,
      reason: "http",
      status: response.status,
      message: `The account service did not return JSON (${response.status}).`,
    };
  }

  if (!response.ok || payload?.error) {
    return {
      ok: false,
      reason: "http",
      status: response.status,
      message: payload?.error?.json?.message || `Request failed (${response.status}).`,
    };
  }

  const data = payload?.result?.data;
  return { ok: true, data: (data && "json" in data ? data.json : data) as T };
}

export function trpcQuery<T>(path: string, input?: unknown) {
  return call<T>(path, input, "GET");
}

export function trpcMutation<T>(path: string, input?: unknown) {
  return call<T>(path, input, "POST");
}
