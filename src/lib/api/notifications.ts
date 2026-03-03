import apiClient from "./client";
import { Notification, NotificationPreferences, PaginatedResponse, ApiResponse } from "@/lib/types";

export const notificationsApi = {
  getAll: async (page = 0, size = 20): Promise<PaginatedResponse<Notification>> => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Notification>>>("/notifications", { params: { page, size } });
    return response.data.data;
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get<ApiResponse<number>>("/notifications/unread-count");
    return response.data.data;
  },

  markAsRead: async (id: string): Promise<void> => {
    await apiClient.put(`/notifications/${id}/read`);
  },

  markAllRead: async (): Promise<void> => {
    await apiClient.put("/notifications/read-all");
  },

  getPreferences: async (): Promise<NotificationPreferences> => {
    const response = await apiClient.get<ApiResponse<NotificationPreferences>>("/notifications/preferences");
    return response.data.data;
  },

  updatePreferences: async (data: NotificationPreferences): Promise<NotificationPreferences> => {
    const response = await apiClient.put<ApiResponse<NotificationPreferences>>("/notifications/preferences", data);
    return response.data.data;
  },
};
