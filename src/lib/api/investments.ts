import apiClient from "./client";
import { Investment, InvestmentRequest, Portfolio, PaymentInitiation, PaymentResponse, PaginatedResponse, ApiResponse, InvestmentTimelineEvent, ActivityEvent, PaymentStatusResponse, AutoInvestPreferences, InvestmentCertificateResponse, SubscriptionAgreementResponse, SignAgreementRequest } from "@/lib/types";

export const investmentsApi = {
  create: async (data: InvestmentRequest): Promise<Investment> => {
    const response = await apiClient.post<ApiResponse<Investment>>("/investments", data);
    return response.data.data;
  },

  getMyInvestments: async (page = 0, size = 10): Promise<PaginatedResponse<Investment>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Investment>>>("/investments", { params: { page, size } });
    return response.data.data;
  },

  getById: async (id: string): Promise<Investment> => {
    const response = await apiClient.get<ApiResponse<Investment>>(`/investments/${id}`);
    return response.data.data;
  },

  cancel: async (id: string): Promise<Investment> => {
    const response = await apiClient.post<ApiResponse<Investment>>(`/investments/${id}/cancel`);
    return response.data.data;
  },

  getPortfolio: async (): Promise<Portfolio> => {
    const response = await apiClient.get<ApiResponse<Portfolio>>("/investments/portfolio");
    return response.data.data;
  },

  initiatePayment: async (data: PaymentInitiation): Promise<PaymentResponse> => {
    const response = await apiClient.post<ApiResponse<PaymentResponse>>("/payments/initiate", data);
    return response.data.data;
  },

  getTimeline: async (investmentId: string): Promise<InvestmentTimelineEvent[]> => {
    const response = await apiClient.get<ApiResponse<InvestmentTimelineEvent[]>>(`/investments/${investmentId}/timeline`);
    return response.data.data;
  },

  getActivity: async (page = 0, size = 20): Promise<PaginatedResponse<ActivityEvent>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<ActivityEvent>>>("/investments/activity", { params: { page, size } });
    return response.data.data;
  },

  getCampaignInvestments: async (campaignId: string, page = 0, size = 20): Promise<PaginatedResponse<Investment>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Investment>>>(`/investments/campaigns/${campaignId}`, { params: { page, size } });
    return response.data.data;
  },

  exportPortfolio: async (): Promise<Blob> => {
    const response = await apiClient.get("/investments/portfolio/export", { responseType: "blob" });
    return response.data;
  },

  checkPaymentStatus: async (providerReference: string): Promise<PaymentStatusResponse> => {
    const response = await apiClient.get<ApiResponse<PaymentStatusResponse>>(`/payments/status/${providerReference}`);
    return response.data.data;
  },

  getAutoInvest: async (): Promise<AutoInvestPreferences> => {
    const response = await apiClient.get<ApiResponse<AutoInvestPreferences>>("/investments/auto-invest");
    return response.data.data;
  },

  updateAutoInvest: async (data: AutoInvestPreferences): Promise<AutoInvestPreferences> => {
    const response = await apiClient.put<ApiResponse<AutoInvestPreferences>>("/investments/auto-invest", data);
    return response.data.data;
  },

  enableAutoInvest: async (): Promise<void> => {
    await apiClient.post("/investments/auto-invest/enable");
  },

  disableAutoInvest: async (): Promise<void> => {
    await apiClient.post("/investments/auto-invest/disable");
  },

  deleteAutoInvest: async (): Promise<void> => {
    await apiClient.delete("/investments/auto-invest");
  },

  getCertificate: async (investmentId: string): Promise<InvestmentCertificateResponse> => {
    const response = await apiClient.get<ApiResponse<InvestmentCertificateResponse>>(`/investments/${investmentId}/certificate`);
    return response.data.data;
  },

  getAgreement: async (investmentId: string): Promise<SubscriptionAgreementResponse> => {
    const response = await apiClient.get<ApiResponse<SubscriptionAgreementResponse>>(`/investments/${investmentId}/agreement`);
    return response.data.data;
  },

  signAgreement: async (investmentId: string, data: SignAgreementRequest): Promise<SubscriptionAgreementResponse> => {
    const response = await apiClient.post<ApiResponse<SubscriptionAgreementResponse>>(`/investments/${investmentId}/agreement/sign`, data);
    return response.data.data;
  },

  countersignAgreement: async (investmentId: string, agreementId: string, documentUrl?: string): Promise<SubscriptionAgreementResponse> => {
    const response = await apiClient.put<ApiResponse<SubscriptionAgreementResponse>>(`/investments/${investmentId}/agreement/${agreementId}/countersign`, { documentUrl });
    return response.data.data;
  },
};
