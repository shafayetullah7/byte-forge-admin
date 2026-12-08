"use action";

import { action, json } from "@solidjs/router";
import { getTagGroups, getTagGroupDetail, getTagGroupTranslations } from "./tag-groups.api";
import { getTagsByGroup } from "../tags/tags.api";
import { apiClient } from "../../api-client";
import type {
  BulkImportTagGroupsPayload,
  BulkImportTagGroupsResult,
} from "./tag-groups-bulk-import.types";

export const bulkImportTagGroups = action(
  async (payload: BulkImportTagGroupsPayload) => {
    const result = await apiClient<BulkImportTagGroupsResult>(
      "/admin/tag-groups/bulk-import",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return json(result, { revalidate: payload.options.dryRun ? [] : [getTagGroups.key, getTagGroupDetail.key, getTagGroupTranslations.key, getTagsByGroup.key] });
  },
  "bulk-import-tag-groups",
);
