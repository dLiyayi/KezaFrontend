import apiClient from "./client";
import { FundDisbursementRequest, FundDisbursementResponse, ApiResponse } from "@/lib/types";

export const disbursementsApi = {
  requestDisbursement: async (campaignId: string, data: FundDisbursementRequest): Promise<FundDisbursementResponse> => {
    const response = await apiClient.post<ApiResponse<FundDisbursementResponse>>(`/campaigns/${campaignId}/disbursements/request`, data);
    return response.data.data;
  },

  getDisbursements: async (campaignId: string): Promise<FundDisbursementResponse[]> => {
    const response = await apiClient.get<ApiResponse<FundDisbursementResponse[]>>(`/campaigns/${campaignId}/disbursements`);
    return response.data.data;
  },

  processDisbursement: async (campaignId: string, id: string, approved: boolean): Promise<FundDisbursementResponse> => {
    const response = await apiClient.put<ApiResponse<FundDisbursementResponse>>(`/campaigns/${campaignId}/disbursements/${id}/process`, { approved });
    return response.data.data;
  },
};
