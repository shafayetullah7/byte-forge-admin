import { query } from "@solidjs/router";
import { apiClient } from "../../api-client";
import { normalizePaginated } from "../../pagination";
import type { AdminOrderSummary } from "../orders/orders.types";
import type { AdminUserDetail, AdminUserFilter, AdminUserSummary } from "./users.types";

const BASE_PATH = "/admin/users";

export const getAdminUsers = query(async (filter?: AdminUserFilter) => {
  const params: Record<string, string | number | boolean | undefined> = {};
  if (filter) {
    if (filter.page !== undefined) params.page = filter.page;
    if (filter.limit !== undefined) params.limit = filter.limit;
    if (filter.search) params.search = filter.search;
    if (filter.sortBy) params.sortBy = filter.sortBy;
    if (filter.sortOrder) params.sortOrder = filter.sortOrder;
    if (filter.buyersOnly === false) params.buyersOnly = "false";
  }

  const response = await apiClient<unknown>(BASE_PATH, {
    params,
    unwrapData: false,
  });

  return normalizePaginated<AdminUserSummary>(response);
}, "admin-users");

export const getAdminUser = query(async (userId: string) => {
  return apiClient<AdminUserDetail>(`${BASE_PATH}/${userId}`);
}, "admin-user-detail");

export const getAdminUserOrders = query(async (userId: string) => {
  const response = await apiClient<unknown>(
    `${BASE_PATH}/${userId}/orders`,
    { unwrapData: false },
  );

  return normalizePaginated<AdminOrderSummary>(response);
}, "admin-user-orders");
