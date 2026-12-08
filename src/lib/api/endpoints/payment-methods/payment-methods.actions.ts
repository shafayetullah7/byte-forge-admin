"use action";
import { action, json } from "@solidjs/router";
import { getPaymentMethods, getPaymentMethod } from "./payment-methods.api";
import { apiClient } from "../../api-client";
import type {
  CreatePaymentMethodDto,
  PaymentMethod,
  UpdatePaymentMethodDto,
} from "./payment-methods.types";

function getPaymentMethodsKeys(id?: string): string[] {
  return [getPaymentMethods.key, id ? getPaymentMethod.keyFor(id) : getPaymentMethod.key];
}

export const createPaymentMethod = action(async (data: CreatePaymentMethodDto) => {
  const result = await apiClient<PaymentMethod>("/admin/payment-methods", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json(result, { revalidate: getPaymentMethodsKeys() });
}, "create-payment-method");

export const updatePaymentMethod = action(
  async (id: string, data: UpdatePaymentMethodDto) => {
    const result = await apiClient<PaymentMethod>(`/admin/payment-methods/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return json(result, { revalidate: getPaymentMethodsKeys(id) });
  },
  "update-payment-method",
);

export const activatePaymentMethod = action(async (id: string) => {
  const result = await apiClient<PaymentMethod>(
    `/admin/payment-methods/${id}/activate`,
    { method: "PATCH" },
  );
  return json(result, { revalidate: getPaymentMethodsKeys(id) });
}, "activate-payment-method");

export const deactivatePaymentMethod = action(async (id: string) => {
  const result = await apiClient<PaymentMethod>(
    `/admin/payment-methods/${id}/deactivate`,
    { method: "PATCH" },
  );
  return json(result, { revalidate: getPaymentMethodsKeys(id) });
}, "deactivate-payment-method");
