import apiClient from "./client";
import { IssuerApplicationRequest, IssuerApplicationResponse, IssuerOnboardingStepResponse, PaginatedResponse, ApiResponse } from "@/lib/types";

export const issuerOnboardingApi = {
  apply: async (data: IssuerApplicationRequest): Promise<IssuerApplicationResponse> => {
    const response = await apiClient.post<ApiResponse<IssuerApplicationResponse>>("/issuer/onboarding/apply", data);
    return response.data.data;
  },

  getMyApplication: async (): Promise<IssuerApplicationResponse> => {
    const response = await apiClient.get<ApiResponse<IssuerApplicationResponse>>("/issuer/onboarding/my-application");
    return response.data.data;
  },

  withdrawApplication: async (): Promise<void> => {
    await apiClient.delete("/issuer/onboarding/my-application");
  },

  getApplications: async (status?: string, page = 0, size = 20): Promise<PaginatedResponse<IssuerApplicationResponse>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<IssuerApplicationResponse>>>("/issuer/onboarding/applications", { params: { status, page, size } });
    return response.data.data;
  },

  getApplicationById: async (id: string): Promise<IssuerApplicationResponse> => {
    const response = await apiClient.get<ApiResponse<IssuerApplicationResponse>>(`/issuer/onboarding/applications/${id}`);
    return response.data.data;
  },

  reviewApplication: async (id: string, approved: boolean, notes?: string): Promise<IssuerApplicationResponse> => {
    const response = await apiClient.put<ApiResponse<IssuerApplicationResponse>>(`/issuer/onboarding/applications/${id}/review`, null, { params: { approved, notes } });
    return response.data.data;
  },

  assignManager: async (id: string, managerId: string): Promise<IssuerApplicationResponse> => {
    const response = await apiClient.put<ApiResponse<IssuerApplicationResponse>>(`/issuer/onboarding/applications/${id}/assign-manager?managerId=${encodeURIComponent(managerId)}`);
    return response.data.data;
  },

  updateStep: async (id: string, stepId: string, status: string, notes?: string): Promise<IssuerOnboardingStepResponse> => {
    const response = await apiClient.put<ApiResponse<IssuerOnboardingStepResponse>>(`/issuer/onboarding/applications/${id}/steps/${stepId}`, null, { params: { status, notes } });
    return response.data.data;
  },

  getProgress: async (id: string): Promise<IssuerOnboardingStepResponse[]> => {
    const response = await apiClient.get<ApiResponse<IssuerOnboardingStepResponse[]>>(`/issuer/onboarding/applications/${id}/progress`);
    return response.data.data;
  },
};
