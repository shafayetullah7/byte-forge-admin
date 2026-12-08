import { query, createAsync, action, redirect } from "@solidjs/router";
import { authApi } from "~/lib/api/endpoints/auth.api";
import { isUnauthorized } from "~/lib/api/auth-cookies";

/**
 * Session Management for ByteForge Admin
 * Aligned with ByteForge Frontend patterns.
 */

/**
 * Server-side session loader
 */
export const getSession = query(async (required = false) => {
  "use server";
  try {
    return await authApi.checkAuth();
  } catch (error) {
    if (isUnauthorized(error)) {
      if (required) throw redirect("/login");
      return null;
    }
    throw error;
  }
}, "admin-session");

/**
 * Perform a logout operation via SolidStart actions
 */
export const logoutAction = action(async () => {
  "use server";
  try {
    await authApi.logout();
  } catch (error) {
    if (!isUnauthorized(error)) return { success: false as const, message: "Sign out failed. Please retry." };
  }

  // Action handles redirecting and clearing cache automatically
  throw redirect("/login", {
    revalidate: "admin-session"
  });
}, "admin-logout");

/**
 * Hook to access the current session
 */
export const useSession = (required = false) =>
  createAsync(() => getSession(required), { deferStream: true });
