import { ApiError } from "./types";
import { createRefreshCoordinator, classifyRefresh, refreshAcrossTabs } from "./refresh-coordinator";
import { getCookieValue, mergeAdminCookies, canAttemptRefresh } from "./auth-cookies";
import type { getRequestEvent } from "solid-js/web";

export interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  strict?: boolean; // Enable authentication recovery. Default: true
  redirectOnUnauthorized?: boolean;
  responseType?: "json" | "blob" | "text";
  unwrapData?: boolean; // If false, returns full response (with meta). Default: true
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? (() => {
        throw new Error("VITE_API_BASE_URL is required in production");
      })()
    : "http://localhost:3005/api/v1");

/**
 * Build URL with query parameters
 */
export const buildURL = (
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined>
): string => {
  const base = API_BASE_URL.endsWith("/") ? API_BASE_URL : `${API_BASE_URL}/`;
  const path = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
  const url = new URL(path, base);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
};

const coordinator = createRefreshCoordinator<Response>();
const TIMEOUT_MS = 15000;

function csrf(headers: Headers): string | undefined {
  return getCookieValue(import.meta.env.SSR ? headers.get("cookie") : document.cookie, "xsrf-token");
}

function applyCsrf(headers: Headers, method: string): void {
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return;
  const value = csrf(headers);
  if (value) headers.set("X-XSRF-TOKEN", value);
  else headers.delete("X-XSRF-TOKEN");
}

function requestSignal(signal?: AbortSignal | null): AbortSignal {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

export async function fetcher<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { params, strict = true, redirectOnUnauthorized = true, responseType, unwrapData = true, signal, ...init } = options;
  const url = buildURL(endpoint, params);
  const headers = new Headers(init.headers);
  if (init.body != null && !headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  let event: ReturnType<typeof getRequestEvent> | undefined;
  if (import.meta.env.SSR) {
    const web = await import("solid-js/web");
    event = web.getRequestEvent();
    if (event) {
      for (const name of ["cookie", "origin", "referer", "user-agent"]) {
        const value = event.request.headers.get(name);
        if (value && !headers.has(name)) headers.set(name, value);
      }
    }
  }
  const method = (init.method ?? "GET").toUpperCase();
  applyCsrf(headers, method);
  const makeRequest = (requestHeaders: Headers) => fetch(url, {
    ...init, headers: requestHeaders, credentials: "include", cache: "no-store", redirect: "error",
    signal: requestSignal(signal),
  });

  async function forward(response: Response): Promise<void> {
    if (import.meta.env.SSR && event) {
      const { propagateSetCookies } = await import("./api-client.server");
      propagateSetCookies(event, response);
    }
  }

  try {
    let response = await makeRequest(headers);
    const isAuthRoute = /^\/?admin\/auth\/(login|register|refresh)(\/|$)/.test(endpoint);
    if (canAttemptRefresh(response.status, strict, isAuthRoute, csrf(headers))) {
      const snapshot = headers.get("cookie");
      const refresh = async () => {
        const refreshHeaders = new Headers();
        for (const name of ["cookie", "origin", "referer", "user-agent"]) {
          const value = headers.get(name);
          if (value) refreshHeaders.set(name, value);
        }
        applyCsrf(refreshHeaders, "POST");
        if (!refreshHeaders.has("X-XSRF-TOKEN")) {
          throw new ApiError("Session verification temporarily unavailable", 503);
        }
        if (import.meta.env.SSR) {
          const { canForwardCookies } = await import("./api-client.server");
          if (!canForwardCookies(event)) throw new ApiError("Cannot refresh session in this request", 503);
        }
        return fetch(buildURL("/admin/auth/refresh"), {
          method: "POST", headers: refreshHeaders, credentials: "include", cache: "no-store", redirect: "error",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
      };
      let refreshed: Response;
      try {
        refreshed = await coordinator.run(import.meta.env.SSR, event?.request, snapshot ?? "", () => {
          if (import.meta.env.SSR || typeof navigator === "undefined" || !navigator.locks) return refresh();
          return refreshAcrossTabs(
            (operation) => navigator.locks.request("byte-forge-admin-refresh", { signal: AbortSignal.timeout(TIMEOUT_MS) }, operation),
            () => fetch(buildURL("/admin/auth/check"), { credentials: "include", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS) }),
            refresh,
            (result) => result.status,
          );
        });
      } catch {
        throw new ApiError("Session verification temporarily unavailable", 503);
      }
      const outcome = classifyRefresh(refreshed.status);
      if (outcome === "unavailable") throw new ApiError("Session verification temporarily unavailable", 503);
      if (outcome === "retry") {
        await forward(refreshed);
        const retryHeaders = new Headers(headers);
        if (import.meta.env.SSR) {
          retryHeaders.set("cookie", mergeAdminCookies(snapshot, refreshed.headers.getSetCookie()));
        }
        applyCsrf(retryHeaders, method);
        response = await makeRequest(retryHeaders);
      }
    }
    await forward(response);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 401 && strict && !isAuthRoute && redirectOnUnauthorized) {
        if (import.meta.env.SSR) {
          const { redirect } = await import("@solidjs/router");
          throw redirect("/login");
        }
        window.location.assign("/login");
      }
      const message = typeof errorData?.message === "string" ? errorData.message : `API Error: ${response.status}`;
      throw new ApiError(message, response.status, errorData);
    }
    if (response.status === 204) return undefined as T;
    if (responseType === "blob") return (await response.blob()) as T;
    if (responseType === "text") return (await response.text()) as T;
    const result = await response.json();
    if (!unwrapData) return result as T;
    if (result && typeof result === "object" && "success" in result && "data" in result) return result.data as T;
    return result as T;
  } catch (error) {
    if (error instanceof Response || error instanceof ApiError) throw error;
    throw new ApiError("API request or session verification unavailable", 503);
  }
}

export const apiClient = fetcher;
