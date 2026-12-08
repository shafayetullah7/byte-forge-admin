import type { PaginatedResult } from "./types";

/** Normalize the backend's wire metadata (pages) to the UI contract. */
export function normalizePaginated<T>(response: unknown): PaginatedResult<T> {
  if (!response || typeof response !== "object" || !("data" in response) ||
      !Array.isArray(response.data) || !("meta" in response) ||
      !response.meta || typeof response.meta !== "object") {
    throw new Error("Unexpected paginated API response");
  }
  const meta = response.meta as Record<string, unknown>;
  const { total, page, limit } = meta;
  const totalPages = meta.totalPages ?? meta.pages;
  const valid = (value: unknown): value is number =>
    typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
  if (!valid(total) || !valid(page) || page < 1 || !valid(limit) || limit < 1 ||
      !valid(totalPages)) {
    throw new Error("Invalid pagination metadata");
  }
  return {
    data: response.data as T[],
    meta: { total, page, limit, totalPages,
      hasNext: page < totalPages, hasPrevious: page > 1 },
  };
}
