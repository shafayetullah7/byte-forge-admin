"use action";

import { action, json } from "@solidjs/router";
import { getCategories, getCategoryTree, getCategoryDetail, getCategoryAncestors, getCategoryTranslations } from "./categories.api";
import { apiClient } from "../../api-client";
import type {
  BulkImportCategoriesPayload,
  BulkImportCategoriesResult,
} from "./categories-bulk-import.types";

export const bulkImportCategories = action(
  async (payload: BulkImportCategoriesPayload) => {
    const result = await apiClient<BulkImportCategoriesResult>(
      "/admin/categories/bulk-import",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return json(result, { revalidate: payload.options.dryRun ? [] : [getCategories.key, getCategoryTree.key, getCategoryDetail.key, getCategoryAncestors.key, getCategoryTranslations.key] });
  },
  "bulk-import-categories",
);
