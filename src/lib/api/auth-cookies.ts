const ADMIN_COOKIE_NAMES = new Set(["adminAccessToken", "adminRefreshToken", "xsrf-token"]);

export function getCookieValue(cookieHeader: string | null, name: string): string | undefined {
  for (const pair of (cookieHeader ?? "").split(";")) {
    const index = pair.indexOf("=");
    if (index > 0 && pair.slice(0, index).trim() === name) return pair.slice(index + 1).trim();
  }
  return undefined;
}

/** Merge only the admin credentials from a trusted API refresh response. */
export function mergeAdminCookies(cookieHeader: string | null, setCookies: string[]): string {
  const jar = new Map<string, string>();
  for (const segment of (cookieHeader ?? "").split(";")) {
    const index = segment.indexOf("=");
    if (index > 0) jar.set(segment.slice(0, index).trim(), segment.slice(index + 1).trim());
  }
  for (const setCookie of setCookies) {
    const [pair, ...attributes] = setCookie.split(";");
    const index = pair.indexOf("=");
    if (index <= 0) continue;
    const name = pair.slice(0, index).trim();
    if (!ADMIN_COOKIE_NAMES.has(name)) continue;
    const value = pair.slice(index + 1);
    const maxAge = attributes.find((attr) => /^\s*max-age=/i.test(attr));
    if (!value || (maxAge && Number(maxAge.split("=")[1]) <= 0)) jar.delete(name);
    else jar.set(name, value);
  }
  return Array.from(jar, ([name, value]) => name + "=" + value).join("; ");
}

export function isUnauthorized(error: unknown): boolean {
  return typeof error === "object" && error !== null && "status" in error && error.status === 401;
}

/** A signed-out browser has no CSRF cookie. Preserve the original 401. */
export function canAttemptRefresh(status: number, strict: boolean, isAuthRoute: boolean, xsrf: string | undefined): boolean {
  return status === 401 && strict && !isAuthRoute && Boolean(xsrf);
}
