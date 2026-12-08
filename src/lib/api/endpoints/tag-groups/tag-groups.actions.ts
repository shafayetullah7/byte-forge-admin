"use action";
import { action, json } from "@solidjs/router";
import { getTagGroups, getTagGroupDetail, getTagGroupTranslations } from "./tag-groups.api";
import { getTagsByGroup } from "../tags/tags.api";
import { apiClient } from "../../api-client";
import type {
  TagGroup,
  CreateTagGroupDto,
  UpdateTagGroupDto,
  TagGroupTranslation,
  UpsertTagGroupTranslationDto,
} from "./tag-groups.types";

/**
 * Create a new tag group (supports inline tag creation via translations).
 */
export const createTagGroup = action(async (data: CreateTagGroupDto) => {
  const result = await apiClient<TagGroup>("/admin/tag-groups", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json(result, { revalidate: [getTagGroups.key, getTagGroupDetail.key, getTagGroupTranslations.key, getTagsByGroup.key] });
}, "create-tag-group");

/**
 * Update an existing tag group's slug or active status.
 */
export const updateTagGroup = action(
  async (id: string, data: UpdateTagGroupDto) => {
    const result = await apiClient<TagGroup>(`/admin/tag-groups/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return json(result, { revalidate: [getTagGroups.key, getTagGroupDetail.key, getTagGroupTranslations.key, getTagsByGroup.key] });
  },
  "update-tag-group"
);

/**
 * Soft-delete a tag group.
 * Note: Fails if the group still contains active tags.
 */
export const deleteTagGroup = action(async (id: string) => {
  const result = await apiClient<null>(`/admin/tag-groups/${id}`, {
    method: "DELETE",
  });
  return json(result, { revalidate: [getTagGroups.key, getTagGroupDetail.key, getTagGroupTranslations.key, getTagsByGroup.key] });
}, "delete-tag-group");

// ─── Tag Group Translations ───────────────────────────────────────────────────

/**
 * Upsert a translation for a Tag Group (Create or Update)
 */
export const upsertTagGroupTranslation = action(
  async (groupId: string, data: UpsertTagGroupTranslationDto) => {
    const result = await apiClient<TagGroupTranslation>(
      `/admin/tag-groups/${groupId}/translations`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return json(result, { revalidate: [getTagGroups.key, getTagGroupDetail.key, getTagGroupTranslations.key, getTagsByGroup.key] });
  },
  "upsert-tag-group-translation"
);

/**
 * Delete a specific translation locale from a Tag Group
 */
export const deleteTagGroupTranslation = action(
  async (groupId: string, locale: string) => {
    const result = await apiClient<void>(
      `/admin/tag-groups/${groupId}/translations/${locale}`,
      {
        method: "DELETE",
      }
    );
    return json(result, { revalidate: [getTagGroups.key, getTagGroupDetail.key, getTagGroupTranslations.key, getTagsByGroup.key] });
  },
  "delete-tag-group-translation"
);
