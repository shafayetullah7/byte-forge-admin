"use action";

import { action, reload } from "@solidjs/router";
import { getAdminReviews, getAdminReview } from "./reviews.api";
import { apiClient } from "../../api-client";
import type { AdminReview } from "./reviews.types";

function getReviewCachesKeys(reviewId?: string): string[] {
  return [getAdminReviews.key, reviewId ? getAdminReview.keyFor(reviewId) : getAdminReview.key];
}

export const featureAdminReview = action(async (reviewId: string) => {
  await apiClient<AdminReview>(`/admin/reviews/${reviewId}/feature`, {
    method: "PATCH",
  });
  throw reload({ revalidate: getReviewCachesKeys(reviewId) });
}, "feature-admin-review");

export const unfeatureAdminReview = action(async (reviewId: string) => {
  await apiClient<AdminReview>(`/admin/reviews/${reviewId}/unfeature`, {
    method: "PATCH",
  });
  throw reload({ revalidate: getReviewCachesKeys(reviewId) });
}, "unfeature-admin-review");

export const removeAdminReview = action(
  async (input: { reviewId: string; reason: string }) => {
    await apiClient<AdminReview>(`/admin/reviews/${input.reviewId}/remove`, {
      method: "PATCH",
      body: JSON.stringify({ reason: input.reason }),
    });
    throw reload({ revalidate: getReviewCachesKeys(input.reviewId) });
  },
  "remove-admin-review",
);

export const restoreAdminReview = action(async (reviewId: string) => {
  await apiClient<AdminReview>(`/admin/reviews/${reviewId}/restore`, {
    method: "PATCH",
  });
  throw reload({ revalidate: getReviewCachesKeys(reviewId) });
}, "restore-admin-review");

export const updateAdminReviewReportStatus = action(
  async (input: { reportId: string; status: "OPEN" | "RESOLVED" | "DISMISSED" }) => {
    await apiClient(`/admin/reviews/reports/${input.reportId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: input.status }),
    });
    throw reload({ revalidate: getReviewCachesKeys() });
  },
  "update-admin-review-report-status",
);
