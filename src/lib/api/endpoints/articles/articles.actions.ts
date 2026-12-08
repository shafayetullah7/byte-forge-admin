"use action";

import { action, reload } from "@solidjs/router";
import { getAdminArticles, getAdminArticle } from "./articles.api";
import { apiClient } from "../../api-client";
import type { AdminArticleDetail } from "./articles.types";

function getArticleCachesKeys(articleId?: string): string[] {
  return [getAdminArticles.key, articleId ? getAdminArticle.keyFor(articleId) : getAdminArticle.key];
}

export const approveAdminArticle = action(async (articleId: string) => {
  await apiClient<AdminArticleDetail>(`/admin/articles/${articleId}/approve`, {
    method: "POST",
  });
  throw reload({ revalidate: getArticleCachesKeys(articleId) });
}, "approve-admin-article");

export const rejectAdminArticle = action(
  async (input: { articleId: string; reason: string }) => {
    await apiClient<AdminArticleDetail>(
      `/admin/articles/${input.articleId}/reject`,
      {
        method: "POST",
        body: JSON.stringify({ reason: input.reason }),
      },
    );
    throw reload({ revalidate: getArticleCachesKeys(input.articleId) });
  },
  "reject-admin-article",
);

export const setAdminArticleEditorsPick = action(
  async (input: { articleId: string; isEditorsPick: boolean }) => {
    await apiClient<AdminArticleDetail>(
      `/admin/articles/${input.articleId}/editors-pick`,
      {
        method: "PATCH",
        body: JSON.stringify({ isEditorsPick: input.isEditorsPick }),
      },
    );
    throw reload({ revalidate: getArticleCachesKeys(input.articleId) });
  },
  "set-admin-article-editors-pick",
);
