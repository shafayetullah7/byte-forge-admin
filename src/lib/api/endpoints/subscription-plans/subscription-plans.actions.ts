"use action";
import { action, json } from "@solidjs/router";
import { getSubscriptionPlans, getSubscriptionPlan } from "./subscription-plans.api";
import { apiClient } from "../../api-client";
import type {
  CreateSubscriptionPlanDto,
  SubscriptionPlan,
  UpdateSubscriptionPlanDto,
} from "./subscription-plans.types";

function getSubscriptionPlansKeys(id?: string): string[] {
  return [getSubscriptionPlans.key, id ? getSubscriptionPlan.keyFor(id) : getSubscriptionPlan.key];
}

export const createSubscriptionPlan = action(async (data: CreateSubscriptionPlanDto) => {
  const result = await apiClient<SubscriptionPlan>("/admin/subscription/plans", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json(result, { revalidate: getSubscriptionPlansKeys() });
}, "create-subscription-plan");

export const updateSubscriptionPlan = action(
  async (id: string, data: UpdateSubscriptionPlanDto) => {
    const result = await apiClient<SubscriptionPlan>(`/admin/subscription/plans/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return json(result, { revalidate: getSubscriptionPlansKeys(id) });
  },
  "update-subscription-plan",
);

export const syncSubscriptionPlanToStripe = action(async (id: string) => {
  const result = await apiClient<SubscriptionPlan>(
    `/admin/subscription/plans/${id}/sync-stripe`,
    { method: "POST" },
  );
  return json(result, { revalidate: getSubscriptionPlansKeys(id) });
}, "sync-subscription-plan-stripe");

export const retireSubscriptionPlan = action(async (id: string) => {
  const result = await apiClient<SubscriptionPlan>(
    `/admin/subscription/plans/${id}/retire`,
    { method: "PATCH" },
  );
  return json(result, { revalidate: getSubscriptionPlansKeys(id) });
}, "retire-subscription-plan");
