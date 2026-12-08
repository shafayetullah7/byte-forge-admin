import { query } from "@solidjs/router";
import { apiClient } from "../../api-client";
import { normalizePaginated } from "../../pagination";
import type {
  AdminProductDetail,
  AdminProductFilter,
  AdminProductSummary,
} from "./products.types";

const BASE_PATH = "/admin/products";

export const getAdminProducts = query(async (filter?: AdminProductFilter) => {
  const params: Record<string, string | number | undefined> = {};
  if (filter) {
    if (filter.page !== undefined) params.page = filter.page;
    if (filter.limit !== undefined) params.limit = filter.limit;
    if (filter.shopId) params.shopId = filter.shopId;
    if (filter.status) params.status = filter.status;
    if (filter.productType) params.productType = filter.productType;
    if (filter.search) params.search = filter.search;
    if (filter.sortBy) params.sortBy = filter.sortBy;
    if (filter.sortOrder) params.sortOrder = filter.sortOrder;
  }

  const response = await apiClient<unknown>(BASE_PATH, {
    params,
    unwrapData: false,
  });

  return normalizePaginated<AdminProductSummary>(response);
}, "admin-products");

export const getAdminProduct = query(async (productId: string) => {
  return apiClient<AdminProductDetail>(`${BASE_PATH}/${productId}`);
}, "admin-product-detail");
