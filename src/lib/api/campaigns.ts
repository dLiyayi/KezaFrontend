import apiClient from "./client";
import { Campaign, CampaignFilters, CampaignQuestion, CampaignMedia, CampaignUpdate, CreateCampaignUpdateRequest, PaginatedResponse, ApiResponse } from "@/lib/types";

export const campaignsApi = {
  getAll: async (filters?: CampaignFilters): Promise<PaginatedResponse<Campaign>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Campaign>>>("/campaigns", { params: filters });
    return response.data.data;
  },

  getById: async (id: string): Promise<Campaign> => {
    const response = await apiClient.get<ApiResponse<Campaign>>(`/campaigns/${id}`);
    return response.data.data;
  },

  getFeatured: async (): Promise<Campaign[]> => {
    const response = await apiClient.get<ApiResponse<Campaign[]>>("/campaigns/featured");
    return response.data.data;
  },

  create: async (data: Partial<Campaign>): Promise<Campaign> => {
    const response = await apiClient.post<ApiResponse<Campaign>>("/campaigns", data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<Campaign>, wizardStep?: number): Promise<Campaign> => {
    const path = wizardStep !== undefined
      ? `/campaigns/${id}/wizard/${wizardStep}`
      : `/campaigns/${id}`;
    const response = await apiClient.put<ApiResponse<Campaign>>(path, data);
    return response.data.data;
  },

  submit: async (id: string): Promise<Campaign> => {
    const response = await apiClient.post<ApiResponse<Campaign>>(`/campaigns/${id}/submit`);
    return response.data.data;
  },

  getAnalytics: async (id: string) => {
    const response = await apiClient.get(`/campaigns/${id}/analytics`);
    return response.data.data;
  },

  getMyCampaigns: async (): Promise<Campaign[]> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Campaign> | Campaign[]>>("/campaigns/my-campaigns");
    const data = response.data.data;
    // Backend returns paginated response; extract the content array
    if (Array.isArray(data)) return data;
    return (data as PaginatedResponse<Campaign>).content ?? [];
  },

  getQuestions: async (campaignId: string): Promise<CampaignQuestion[]> => {
    const response = await apiClient.get<ApiResponse<CampaignQuestion[]>>(
      `/campaigns/${campaignId}/questions`
    );
    return response.data.data;
  },

  postQuestion: async (
    campaignId: string,
    question: string
  ): Promise<CampaignQuestion> => {
    const response = await apiClient.post<ApiResponse<CampaignQuestion>>(
      `/campaigns/${campaignId}/questions`,
      { question }
    );
    return response.data.data;
  },

  answerQuestion: async (
    campaignId: string,
    questionId: string,
    answer: string
  ): Promise<CampaignQuestion> => {
    const response = await apiClient.put<ApiResponse<CampaignQuestion>>(
      `/campaigns/${campaignId}/questions/${questionId}/answer`,
      { answer }
    );
    return response.data.data;
  },

  getBySlug: async (slug: string): Promise<Campaign> => {
    const response = await apiClient.get<ApiResponse<Campaign>>(`/campaigns/slug/${slug}`);
    return response.data.data;
  },

  // Media
  uploadMedia: async (campaignId: string, file: File, mediaType: string): Promise<CampaignMedia> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mediaType", mediaType);
    const response = await apiClient.post<ApiResponse<CampaignMedia>>(
      `/campaigns/${campaignId}/media`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data.data;
  },

  deleteMedia: async (campaignId: string, mediaId: string): Promise<void> => {
    await apiClient.delete(`/campaigns/${campaignId}/media/${mediaId}`);
  },

  getMedia: async (campaignId: string): Promise<CampaignMedia[]> => {
    const response = await apiClient.get<ApiResponse<CampaignMedia[]>>(
      `/campaigns/${campaignId}/media`
    );
    return response.data.data;
  },

  // Updates
  getUpdates: async (campaignId: string): Promise<CampaignUpdate[]> => {
    const response = await apiClient.get<ApiResponse<CampaignUpdate[]>>(
      `/campaigns/${campaignId}/updates`
    );
    return response.data.data;
  },

  createUpdate: async (campaignId: string, data: CreateCampaignUpdateRequest): Promise<CampaignUpdate> => {
    const response = await apiClient.post<ApiResponse<CampaignUpdate>>(
      `/campaigns/${campaignId}/updates`,
      data
    );
    return response.data.data;
  },

  editUpdate: async (campaignId: string, updateId: string, data: CreateCampaignUpdateRequest): Promise<CampaignUpdate> => {
    const response = await apiClient.put<ApiResponse<CampaignUpdate>>(
      `/campaigns/${campaignId}/updates/${updateId}`,
      data
    );
    return response.data.data;
  },

  deleteUpdate: async (campaignId: string, updateId: string): Promise<void> => {
    await apiClient.delete(`/campaigns/${campaignId}/updates/${updateId}`);
  },
};
