import apiClient from "./client";
import { AiChatSession, AiChatMessage, AiRecommendation, CampaignOptimizationResponse, AiOnboardingReviewResponse, AiStepReviewResponse, ApiResponse } from "@/lib/types";

export const aiApi = {
  // Session management
  createSession: async (): Promise<AiChatSession> => {
    const response = await apiClient.post<ApiResponse<AiChatSession>>("/ai/chat/sessions");
    return response.data.data;
  },

  getSessions: async (): Promise<AiChatSession[]> => {
    const response = await apiClient.get<ApiResponse<AiChatSession[]>>("/ai/chat/sessions");
    return response.data.data;
  },

  getSessionMessages: async (sessionId: string): Promise<AiChatMessage[]> => {
    const response = await apiClient.get<ApiResponse<AiChatMessage[]>>(`/ai/chat/sessions/${sessionId}/messages`);
    return response.data.data;
  },

  sendMessage: async (sessionId: string, message: string, context?: string): Promise<AiChatMessage> => {
    const response = await apiClient.post<ApiResponse<AiChatMessage>>(
      `/ai/chat/sessions/${sessionId}/messages`,
      { message, context }
    );
    return response.data.data;
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    await apiClient.delete(`/ai/chat/sessions/${sessionId}`);
  },

  analyzeCampaign: async (campaignId: string): Promise<CampaignOptimizationResponse> => {
    const response = await apiClient.get<ApiResponse<CampaignOptimizationResponse>>(`/ai/campaigns/${campaignId}/optimize`);
    return response.data.data;
  },

  getCampaignInsights: async (campaignId: string): Promise<CampaignOptimizationResponse> => {
    const response = await apiClient.get<ApiResponse<CampaignOptimizationResponse>>(`/ai/campaigns/${campaignId}/optimize`);
    return response.data.data;
  },

  getRecommendations: async (): Promise<AiRecommendation[]> => {
    const response = await apiClient.post<ApiResponse<AiRecommendation[]>>("/ai/recommendations");
    return response.data.data;
  },

  validateDocument: async (documentId: string): Promise<{ status: string; message: string }> => {
    const response = await apiClient.post<ApiResponse<{ status: string; message: string }>>("/ai/documents/validate", { documentId });
    return response.data.data;
  },

  // Onboarding AI review
  reviewIssuerApplication: async (applicationId: string): Promise<AiOnboardingReviewResponse> => {
    const response = await apiClient.post<ApiResponse<AiOnboardingReviewResponse>>(`/ai/onboarding/issuer/${applicationId}/review`);
    return response.data.data;
  },

  reviewInvestorAccount: async (accountId: string): Promise<AiOnboardingReviewResponse> => {
    const response = await apiClient.post<ApiResponse<AiOnboardingReviewResponse>>(`/ai/onboarding/investor/accounts/${accountId}/review`);
    return response.data.data;
  },

  reviewOnboardingStep: async (applicationId: string, stepId: string): Promise<AiStepReviewResponse> => {
    const response = await apiClient.post<ApiResponse<AiStepReviewResponse>>(`/ai/onboarding/issuer/${applicationId}/steps/${stepId}/review`);
    return response.data.data;
  },
};
