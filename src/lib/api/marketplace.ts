import apiClient from "./client";
import {
  MarketplaceListing,
  MarketplaceOrder,
  MarketplaceFilters,
  CreateListingRequest,
  PaginatedResponse,
  ApiResponse,
} from "@/lib/types";

export const marketplaceApi = {
  getListings: async (
    filters?: MarketplaceFilters
  ): Promise<PaginatedResponse<MarketplaceListing>> => {
    const response = await apiClient.get<
      ApiResponse<PaginatedResponse<MarketplaceListing>>
    >("/marketplace/listings", { params: filters });
    return response.data.data;
  },

  getMyListings: async (): Promise<MarketplaceListing[]> => {
    const response = await apiClient.get<ApiResponse<MarketplaceListing[]>>(
      "/marketplace/my-listings"
    );
    return response.data.data;
  },

  createListing: async (
    data: CreateListingRequest
  ): Promise<MarketplaceListing> => {
    const response = await apiClient.post<ApiResponse<MarketplaceListing>>(
      "/marketplace/listings",
      data
    );
    return response.data.data;
  },

  buyListing: async (
    listingId: string,
    paymentMethod: string
  ): Promise<MarketplaceOrder> => {
    const response = await apiClient.post<ApiResponse<MarketplaceOrder>>(
      `/marketplace/listings/${listingId}/buy`,
      { paymentMethod }
    );
    return response.data.data;
  },

  cancelListing: async (listingId: string): Promise<void> => {
    await apiClient.delete(`/marketplace/listings/${listingId}`);
  },

  getListingById: async (id: string): Promise<MarketplaceListing> => {
    const response = await apiClient.get<ApiResponse<MarketplaceListing>>(`/marketplace/listings/${id}`);
    return response.data.data;
  },
};
