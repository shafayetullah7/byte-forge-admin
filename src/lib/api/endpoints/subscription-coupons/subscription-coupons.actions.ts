"use action";
import { action, json } from "@solidjs/router";
import { getSubscriptionCoupons, getSubscriptionCoupon } from "./subscription-coupons.api";
import { apiClient } from "../../api-client";
import type {
  CreateSubscriptionCouponDto,
  SubscriptionCoupon,
  UpdateSubscriptionCouponDto,
} from "./subscription-coupons.types";

function getSubscriptionCouponsKeys(id?: string): string[] {
  return [getSubscriptionCoupons.key, id ? getSubscriptionCoupon.keyFor(id) : getSubscriptionCoupon.key];
}

export const createSubscriptionCoupon = action(async (data: CreateSubscriptionCouponDto) => {
  const result = await apiClient<SubscriptionCoupon>("/admin/subscription/coupons", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json(result, { revalidate: getSubscriptionCouponsKeys() });
}, "create-subscription-coupon");

export const updateSubscriptionCoupon = action(
  async (id: string, data: UpdateSubscriptionCouponDto) => {
    const result = await apiClient<SubscriptionCoupon>(`/admin/subscription/coupons/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return json(result, { revalidate: getSubscriptionCouponsKeys(id) });
  },
  "update-subscription-coupon",
);

export const deactivateSubscriptionCoupon = action(async (id: string) => {
  const result = await apiClient<SubscriptionCoupon>(
    `/admin/subscription/coupons/${id}/deactivate`,
    { method: "PATCH" },
  );
  return json(result, { revalidate: getSubscriptionCouponsKeys(id) });
}, "deactivate-subscription-coupon");
