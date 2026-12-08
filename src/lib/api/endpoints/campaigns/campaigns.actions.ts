"use action";

import { action, reload } from "@solidjs/router";
import { getAdminCampaigns, getAdminCampaign } from "./campaigns.api";
import { apiClient } from "../../api-client";
import type { AdminCampaignDetail } from "./campaigns.types";

function getCampaignCachesKeys(campaignId?: string): string[] {
  return [getAdminCampaigns.key, campaignId ? getAdminCampaign.keyFor(campaignId) : getAdminCampaign.key];
}

export const approveAdminCampaign = action(async (campaignId: string) => {
  await apiClient<AdminCampaignDetail>(`/admin/campaigns/${campaignId}/approve`, {
    method: "POST",
  });
  throw reload({ revalidate: getCampaignCachesKeys(campaignId) });
}, "approve-admin-campaign");

export const rejectAdminCampaign = action(
  async (input: { campaignId: string; reason: string }) => {
    await apiClient<AdminCampaignDetail>(
      `/admin/campaigns/${input.campaignId}/reject`,
      {
        method: "POST",
        body: JSON.stringify({ reason: input.reason }),
      },
    );
    throw reload({ revalidate: getCampaignCachesKeys(input.campaignId) });
  },
  "reject-admin-campaign",
);
