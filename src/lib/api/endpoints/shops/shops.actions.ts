"use action";

import { action, reload } from "@solidjs/router";
import { getShops, getShopDetail, getShopStats, getShopVerification } from "./shops.api";
import { apiClient } from "../../api-client";

function shopCacheKeys(id: string) {
  return [getShops.key, getShopStats.key, getShopDetail.keyFor(id), getShopVerification.keyFor(id)];
}

export const approveShop = action(async (id: string): Promise<void> => {
  await apiClient(`/admin/shops/${id}/approve`, { method: "POST" });
  throw reload({ revalidate: shopCacheKeys(id) });
}, "approve-shop");

export const rejectShop = action(
  async (input: {
    id: string;
    reason: string;
    adminNotes?: string;
  }): Promise<void> => {
    await apiClient(`/admin/shops/${input.id}/reject`, {
      method: "POST",
      body: JSON.stringify({
        reason: input.reason,
        adminNotes: input.adminNotes,
      }),
    });
    throw reload({ revalidate: shopCacheKeys(input.id) });
  },
  "reject-shop",
);

export const suspendShop = action(
  async (input: { id: string; reason: string }): Promise<void> => {
    await apiClient(`/admin/shops/${input.id}/suspend`, {
      method: "POST",
      body: JSON.stringify({ reason: input.reason }),
    });
    throw reload({ revalidate: shopCacheKeys(input.id) });
  },
  "suspend-shop",
);

export const deactivateShop = action(
  async (input: { id: string; reason: string }): Promise<void> => {
    await apiClient(`/admin/shops/${input.id}/deactivate`, {
      method: "POST",
      body: JSON.stringify({ reason: input.reason }),
    });
    throw reload({ revalidate: shopCacheKeys(input.id) });
  },
  "deactivate-shop",
);

export const reactivateShop = action(async (id: string): Promise<void> => {
  await apiClient(`/admin/shops/${id}/reactivate`, { method: "POST" });
  throw reload({ revalidate: shopCacheKeys(id) });
}, "reactivate-shop");
