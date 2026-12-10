/**
 * Thin API client. The app never invents account data: when no backend is
 * configured, callers must show the "not connected" state returned here.
 */
const rawBase = import.meta.env.VITE_API_URL as string | undefined;
export const apiBase = rawBase ? rawBase.replace(/\/+$/, "") : null;
export const isApiConfigured = Boolean(apiBase);

export const NOT_CONNECTED_MESSAGE =
  "No backend is connected. Set VITE_API_URL to your API origin to submit this form for real.";

export type ApiFailure = {
  ok: false;
  reason: "not-configured" | "network" | "http";
  message: string;
  status?: number;
};

export type ApiSuccess<T> = { ok: true; data: T };
export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  if (!apiBase) {
    return { ok: false, reason: "not-configured", message: NOT_CONNECTED_MESSAGE };
  }
  try {
    const response = await fetch(`${apiBase}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(init?.headers ?? {}),
      },
    });
    if (!response.ok) {
      let message = `Request failed (${response.status}).`;
      try {
        const payload = (await response.json()) as { message?: string; error?: string };
        message = payload.message ?? payload.error ?? message;
      } catch {
        /* non-JSON error body */
      }
      return { ok: false, reason: "http", status: response.status, message };
    }
    if (response.status === 204) return { ok: true, data: undefined as T };
    return { ok: true, data: (await response.json()) as T };
  } catch {
    return {
      ok: false,
      reason: "network",
      message: "Could not reach the API. Check the connection and try again.",
    };
  }
}

export function postJson<T>(path: string, body: unknown) {
  return apiRequest<T>(path, { method: "POST", body: JSON.stringify(body) });
}
