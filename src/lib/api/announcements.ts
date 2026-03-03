import apiClient from "./client";
import { Announcement, CreateAnnouncementRequest, ApiResponse } from "@/lib/types";

export const announcementsApi = {
  // Public
  getActive: async (): Promise<Announcement[]> => {
    const response = await apiClient.get<ApiResponse<Announcement[]>>("/announcements");
    return response.data.data;
  },

  getById: async (id: string): Promise<Announcement> => {
    const response = await apiClient.get<ApiResponse<Announcement>>(`/announcements/${id}`);
    return response.data.data;
  },

  // Admin
  adminGetAll: async (): Promise<Announcement[]> => {
    const response = await apiClient.get<ApiResponse<Announcement[]>>("/admin/announcements");
    return response.data.data;
  },

  adminGetById: async (id: string): Promise<Announcement> => {
    const response = await apiClient.get<ApiResponse<Announcement>>(`/admin/announcements/${id}`);
    return response.data.data;
  },

  create: async (data: CreateAnnouncementRequest): Promise<Announcement> => {
    const response = await apiClient.post<ApiResponse<Announcement>>("/admin/announcements", data);
    return response.data.data;
  },

  update: async (id: string, data: CreateAnnouncementRequest): Promise<Announcement> => {
    const response = await apiClient.put<ApiResponse<Announcement>>(`/admin/announcements/${id}`, data);
    return response.data.data;
  },

  publish: async (id: string): Promise<void> => {
    await apiClient.post(`/admin/announcements/${id}/publish`);
  },

  unpublish: async (id: string): Promise<void> => {
    await apiClient.post(`/admin/announcements/${id}/unpublish`);
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/announcements/${id}`);
  },
};
