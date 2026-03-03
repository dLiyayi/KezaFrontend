import apiClient from "./client";
import { CampaignInterestRequest, CampaignInterestResponse, CampaignInterestSummary, PaginatedResponse, ApiResponse } from "@/lib/types";

export const campaignInterestApi = {
  registerInterest: async (campaignId: string, data: CampaignInterestRequest): Promise<CampaignInterestResponse> => {
    const response = await apiClient.post<ApiResponse<CampaignInterestResponse>>(`/campaigns/${campaignId}/interest/register`, data);
    return response.data.data;
  },

  getInterestSummary: async (campaignId: string): Promise<CampaignInterestSummary> => {
    const response = await apiClient.get<ApiResponse<CampaignInterestSummary>>(`/campaigns/${campaignId}/interest/summary`);
    return response.data.data;
  },

  getInterestRegistrations: async (campaignId: string, page = 0, size = 20): Promise<PaginatedResponse<CampaignInterestResponse>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<CampaignInterestResponse>>>(`/campaigns/${campaignId}/interest/registrations`, { params: { page, size } });
    return response.data.data;
  },

  notifyInterested: async (campaignId: string): Promise<void> => {
    await apiClient.post(`/campaigns/${campaignId}/interest/notify`);
  },
};
