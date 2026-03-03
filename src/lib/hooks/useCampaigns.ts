"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignsApi } from "@/lib/api/campaigns";
import { CampaignFilters, Campaign, CreateCampaignUpdateRequest } from "@/lib/types";

export function useCampaigns(filters?: CampaignFilters) {
  return useQuery({
    queryKey: ["campaigns", filters],
    queryFn: () => campaignsApi.getAll(filters),
  });
}

export function useCampaign(id: string) {
  return useQuery({
    queryKey: ["campaign", id],
    queryFn: () => campaignsApi.getById(id),
    enabled: !!id,
  });
}

export function useFeaturedCampaigns() {
  return useQuery({
    queryKey: ["campaigns", "featured"],
    queryFn: () => campaignsApi.getFeatured(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Campaign>) => campaignsApi.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["campaigns"] }),
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Campaign> }) => campaignsApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["campaign", id] });
    },
  });
}

export function useSubmitCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => campaignsApi.submit(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["campaign", id] });
    },
  });
}

export function useMyCampaigns() {
  return useQuery({
    queryKey: ["campaigns", "my"],
    queryFn: () => campaignsApi.getMyCampaigns(),
  });
}

export function useCampaignBySlug(slug: string) {
  return useQuery({
    queryKey: ["campaign", "slug", slug],
    queryFn: () => campaignsApi.getBySlug(slug),
    enabled: !!slug,
  });
}

export function useCampaignMedia(campaignId: string) {
  return useQuery({
    queryKey: ["campaign", campaignId, "media"],
    queryFn: () => campaignsApi.getMedia(campaignId),
    enabled: !!campaignId,
  });
}

export function useUploadCampaignMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, file, mediaType }: { campaignId: string; file: File; mediaType: string }) =>
      campaignsApi.uploadMedia(campaignId, file, mediaType),
    onSuccess: (_, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId, "media"] });
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    },
  });
}

export function useDeleteCampaignMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, mediaId }: { campaignId: string; mediaId: string }) =>
      campaignsApi.deleteMedia(campaignId, mediaId),
    onSuccess: (_, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId, "media"] });
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    },
  });
}

export function useCampaignUpdates(campaignId: string) {
  return useQuery({
    queryKey: ["campaign", campaignId, "updates"],
    queryFn: () => campaignsApi.getUpdates(campaignId),
    enabled: !!campaignId,
  });
}

export function useCreateCampaignUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, data }: { campaignId: string; data: CreateCampaignUpdateRequest }) =>
      campaignsApi.createUpdate(campaignId, data),
    onSuccess: (_, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId, "updates"] });
    },
  });
}

export function useEditCampaignUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, updateId, data }: { campaignId: string; updateId: string; data: CreateCampaignUpdateRequest }) =>
      campaignsApi.editUpdate(campaignId, updateId, data),
    onSuccess: (_, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId, "updates"] });
    },
  });
}

export function useDeleteCampaignUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, updateId }: { campaignId: string; updateId: string }) =>
      campaignsApi.deleteUpdate(campaignId, updateId),
    onSuccess: (_, { campaignId }) => {
      queryClient.invalidateQueries({ queryKey: ["campaign", campaignId, "updates"] });
    },
  });
}
