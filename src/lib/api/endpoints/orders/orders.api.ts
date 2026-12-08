import { query } from "@solidjs/router";
import { apiClient } from "../../api-client";
import { normalizePaginated } from "../../pagination";
import type {
  AdminOrderDetail,
  AdminOrderFilter,
  AdminOrderStats,
  AdminOrderStatsFilter,
  AdminOrderSummary,
} from "./orders.types";

const BASE_PATH = "/admin/orders";

export const getAdminOrders = query(async (filter?: AdminOrderFilter) => {
  const params: Record<string, string | number | undefined> = {};
  if (filter) {
    if (filter.page !== undefined) params.page = filter.page;
    if (filter.limit !== undefined) params.limit = filter.limit;
    if (filter.shopId) params.shopId = filter.shopId;
    if (filter.userId) params.userId = filter.userId;
    if (filter.status) params.status = filter.status;
    if (filter.paymentStatus) params.paymentStatus = filter.paymentStatus;
    if (filter.search) params.search = filter.search;
    if (filter.dateFrom) params.dateFrom = filter.dateFrom;
    if (filter.dateTo) params.dateTo = filter.dateTo;
    if (filter.sortBy) params.sortBy = filter.sortBy;
    if (filter.sortOrder) params.sortOrder = filter.sortOrder;
  }

  const response = await apiClient<unknown>(BASE_PATH, {
    params,
    unwrapData: false,
  });

  return normalizePaginated<AdminOrderSummary>(response);
}, "admin-orders");

export const getAdminOrder = query(async (orderId: string) => {
  return apiClient<AdminOrderDetail>(`${BASE_PATH}/${orderId}`);
}, "admin-order-detail");

export const getAdminOrderStats = query(async (filter?: AdminOrderStatsFilter) => {
  const params: Record<string, string | undefined> = {};
  if (filter?.shopId) params.shopId = filter.shopId;
  if (filter?.userId) params.userId = filter.userId;

  return apiClient<AdminOrderStats>(`${BASE_PATH}/stats`, { params });
}, "admin-order-stats");
