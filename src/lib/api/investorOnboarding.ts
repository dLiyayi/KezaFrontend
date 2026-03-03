import apiClient from "./client";
import { InvestorOnboardingStatus, OpenInvestmentAccountRequest, InvestmentAccountResponse, AccreditationRequest, AccreditationResponse, ApiResponse } from "@/lib/types";

export const investorOnboardingApi = {
  getOnboardingStatus: async (): Promise<InvestorOnboardingStatus> => {
    const response = await apiClient.get<ApiResponse<InvestorOnboardingStatus>>("/investor/onboarding/status");
    return response.data.data;
  },

  openAccount: async (data: OpenInvestmentAccountRequest): Promise<InvestmentAccountResponse> => {
    const response = await apiClient.post<ApiResponse<InvestmentAccountResponse>>("/investor/onboarding/accounts", data);
    return response.data.data;
  },

  getAccounts: async (): Promise<InvestmentAccountResponse[]> => {
    const response = await apiClient.get<ApiResponse<InvestmentAccountResponse[]>>("/investor/onboarding/accounts");
    return response.data.data;
  },

  getAccountById: async (id: string): Promise<InvestmentAccountResponse> => {
    const response = await apiClient.get<ApiResponse<InvestmentAccountResponse>>(`/investor/onboarding/accounts/${id}`);
    return response.data.data;
  },

  reviewAccount: async (id: string, approved: boolean, notes?: string): Promise<InvestmentAccountResponse> => {
    const response = await apiClient.put<ApiResponse<InvestmentAccountResponse>>(`/investor/onboarding/admin/accounts/${id}/review`, null, { params: { approved, notes } });
    return response.data.data;
  },

  submitAccreditation: async (data: AccreditationRequest): Promise<AccreditationResponse> => {
    const response = await apiClient.post<ApiResponse<AccreditationResponse>>("/investor/onboarding/accreditation", data);
    return response.data.data;
  },

  getAccreditations: async (): Promise<AccreditationResponse[]> => {
    const response = await apiClient.get<ApiResponse<AccreditationResponse[]>>("/investor/onboarding/accreditation");
    return response.data.data;
  },

  reviewAccreditation: async (id: string, approved: boolean, notes?: string): Promise<AccreditationResponse> => {
    const response = await apiClient.put<ApiResponse<AccreditationResponse>>(`/investor/onboarding/admin/accreditation/${id}/review`, null, { params: { approved, notes } });
    return response.data.data;
  },

  getPendingAccreditations: async (): Promise<AccreditationResponse[]> => {
    const response = await apiClient.get<ApiResponse<AccreditationResponse[]>>("/investor/onboarding/admin/accreditation/pending");
    return response.data.data;
  },
};
