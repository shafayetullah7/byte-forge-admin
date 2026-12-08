"use action";

import { action, reload } from "@solidjs/router";
import { getAdminProducts, getAdminProduct } from "./products.api";
import { apiClient } from "../../api-client";

function getProductCachesKeys(productId?: string): string[] {
  return [getAdminProducts.key, productId ? getAdminProduct.keyFor(productId) : getAdminProduct.key];
}

export const archiveAdminProduct = action(
  async (input: { productId: string; reason?: string }): Promise<void> => {
    await apiClient(`/admin/products/${input.productId}/archive`, {
      method: "PATCH",
      body: JSON.stringify({ reason: input.reason }),
    });
    throw reload({ revalidate: getProductCachesKeys(input.productId) });
  },
  "archive-admin-product",
);

export const restoreAdminProduct = action(async (productId: string): Promise<void> => {
  await apiClient(`/admin/products/${productId}/restore`, {
    method: "PATCH",
  });
  throw reload({ revalidate: getProductCachesKeys(productId) });
}, "restore-admin-product");
