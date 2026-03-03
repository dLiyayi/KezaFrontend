import apiClient from "./client";
import { WatchlistItem, ApiResponse } from "@/lib/types";

export const watchlistApi = {
  add: async (campaignId: string): Promise<WatchlistItem> => {
    const response = await apiClient.post<ApiResponse<WatchlistItem>>("/watchlist", { campaignId });
    return response.data.data;
  },

  remove: async (campaignId: string): Promise<void> => {
    await apiClient.delete(`/watchlist/${campaignId}`);
  },

  getAll: async (): Promise<WatchlistItem[]> => {
    const response = await apiClient.get<ApiResponse<WatchlistItem[]>>("/watchlist");
    return response.data.data;
  },

  check: async (campaignId: string): Promise<boolean> => {
    const response = await apiClient.get<ApiResponse<boolean>>(`/watchlist/check/${campaignId}`);
    return response.data.data;
  },
};
