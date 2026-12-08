"use action";
import { action, json } from "@solidjs/router";
import { getShopSubscription } from "./shop-subscription.api";
import { apiClient } from "../../api-client";
import type {
  AdminShopSubscription,
  ExtendShopSubscriptionDto,
} from "./shop-subscription.types";

export const extendShopSubscription = action(
  async (shopId: string, data: ExtendShopSubscriptionDto) => {
    const result = await apiClient<AdminShopSubscription>(
      `/admin/shops/${shopId}/subscription/extend`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
    return json(result, { revalidate: getShopSubscription.keyFor(shopId) });
  },
  "extend-shop-subscription",
);
