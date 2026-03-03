import apiClient from "./client";
import {
  AdminDashboardStats, AiDueDiligenceReport, AiFraudAlert, User, Campaign,
  PaginatedResponse, ApiResponse, KycDocument, DueDiligenceCheck,
  UpdateDdCheckRequest, AnalyticsOverview,
} from "@/lib/types";

export const adminApi = {
  getDashboardStats: async (): Promise<AdminDashboardStats> => {
    const response = await apiClient.get<ApiResponse<AdminDashboardStats>>("/admin/dashboard");
    return response.data.data;
  },

  getUsers: async (page = 0, size = 20, filters?: Record<string, string>): Promise<PaginatedResponse<User>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<User>>>("/admin/users", { params: { page, size, ...filters } });
    return response.data.data;
  },

  approveKyc: async (userId: string): Promise<void> => {
    await apiClient.post(`/admin/users/${userId}/kyc/approve`);
  },

  rejectKyc: async (userId: string, reason: string): Promise<void> => {
    await apiClient.post(`/admin/users/${userId}/kyc/reject`, { reason });
  },

  getCampaigns: async (page = 0, size = 20): Promise<PaginatedResponse<Campaign>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Campaign>>>("/admin/campaigns", { params: { page, size } });
    return response.data.data;
  },

  startReview: async (id: string): Promise<void> => {
    await apiClient.post(`/campaigns/${id}/start-review`);
  },

  approveCampaign: async (id: string): Promise<void> => {
    await apiClient.post(`/campaigns/${id}/approve`);
  },

  rejectCampaign: async (id: string, reason: string): Promise<void> => {
    await apiClient.post(`/campaigns/${id}/reject`, { reason });
  },

  goLive: async (id: string): Promise<void> => {
    await apiClient.post(`/campaigns/${id}/go-live`);
  },

  getDueDiligenceReport: async (campaignId: string): Promise<AiDueDiligenceReport> => {
    const response = await apiClient.get<ApiResponse<AiDueDiligenceReport>>(`/ai/campaigns/${campaignId}/due-diligence`);
    return response.data.data;
  },

  getFraudAlerts: async (): Promise<AiFraudAlert[]> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<AiFraudAlert> | AiFraudAlert[]>>("/admin/fraud-alerts");
    const data = response.data.data;
    if (Array.isArray(data)) return data;
    return (data as PaginatedResponse<AiFraudAlert>).content ?? [];
  },

  // User management
  getUserById: async (id: string): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>(`/admin/users/${id}`);
    return response.data.data;
  },

  activateUser: async (id: string): Promise<void> => {
    await apiClient.put(`/admin/users/${id}/activate`);
  },

  deactivateUser: async (id: string): Promise<void> => {
    await apiClient.put(`/admin/users/${id}/deactivate`);
  },

  lockUser: async (id: string): Promise<void> => {
    await apiClient.put(`/admin/users/${id}/lock`);
  },

  unlockUser: async (id: string): Promise<void> => {
    await apiClient.put(`/admin/users/${id}/unlock`);
  },

  assignRole: async (id: string, roleName: string): Promise<void> => {
    await apiClient.post(`/admin/users/${id}/roles/${roleName}`);
  },

  removeRole: async (id: string, roleName: string): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}/roles/${roleName}`);
  },

  // Campaign management
  getCampaignById: async (id: string): Promise<Campaign> => {
    const response = await apiClient.get<ApiResponse<Campaign>>(`/admin/campaigns/${id}`);
    return response.data.data;
  },

  assignReviewer: async (id: string, reviewerId: string): Promise<void> => {
    await apiClient.post(`/admin/campaigns/${id}/assign-reviewer`, { reviewerId });
  },

  // KYC
  getKycDocuments: async (page = 0, size = 20): Promise<PaginatedResponse<KycDocument>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<KycDocument>>>("/admin/kyc/documents", { params: { page, size } });
    return response.data.data;
  },

  // Due diligence
  getDdChecks: async (campaignId: string): Promise<DueDiligenceCheck[]> => {
    const response = await apiClient.get<ApiResponse<DueDiligenceCheck[]>>(`/admin/due-diligence/campaigns/${campaignId}/checks`);
    return response.data.data;
  },

  updateDdCheck: async (checkId: string, data: UpdateDdCheckRequest): Promise<DueDiligenceCheck> => {
    const response = await apiClient.put<ApiResponse<DueDiligenceCheck>>(`/admin/due-diligence/checks/${checkId}`, data);
    return response.data.data;
  },

  generateDdReport: async (campaignId: string): Promise<AiDueDiligenceReport> => {
    const response = await apiClient.post<ApiResponse<AiDueDiligenceReport>>(`/ai/campaigns/${campaignId}/due-diligence`);
    return response.data.data;
  },

  // Analytics
  getAnalyticsOverview: async (): Promise<AnalyticsOverview> => {
    const response = await apiClient.get<ApiResponse<AnalyticsOverview>>("/admin/analytics/overview");
    return response.data.data;
  },

  getInvestmentAnalytics: async () => {
    const response = await apiClient.get("/admin/analytics/investments");
    return response.data.data;
  },

  getCampaignAnalytics: async () => {
    const response = await apiClient.get("/admin/analytics/campaigns");
    return response.data.data;
  },

  getUserAnalytics: async () => {
    const response = await apiClient.get("/admin/analytics/users");
    return response.data.data;
  },

  // Fraud
  getFraudAlertById: async (id: string): Promise<AiFraudAlert> => {
    const response = await apiClient.get<ApiResponse<AiFraudAlert>>(`/admin/fraud-alerts/${id}`);
    return response.data.data;
  },

  updateFraudAlertStatus: async (id: string, status: string): Promise<void> => {
    await apiClient.put(`/admin/fraud-alerts/${id}/status`, { status });
  },

  // Payment
  processRefund: async (transactionId: string, reason?: string): Promise<void> => {
    await apiClient.post(`/payments/refund/${transactionId}`, reason ? { reason } : undefined);
  },
};
