"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignInterestApi } from "@/lib/api/campaignInterest";
import { CampaignInterestRequest } from "@/lib/types";

export function useInterestSummary(campaignId: string) {
  return useQuery({
    queryKey: ["campaign-interest", campaignId, "summary"],
    queryFn: () => campaignInterestApi.getInterestSummary(campaignId),
    enabled: !!campaignId,
  });
}

export function useInterestRegistrations(campaignId: string, page = 0, size = 20) {
  return useQuery({
    queryKey: ["campaign-interest", campaignId, "registrations", page, size],
    queryFn: () => campaignInterestApi.getInterestRegistrations(campaignId, page, size),
    enabled: !!campaignId,
  });
}

export function useRegisterInterest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, data }: { campaignId: string; data: CampaignInterestRequest }) =>
      campaignInterestApi.registerInterest(campaignId, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["campaign-interest", variables.campaignId] });
    },
  });
}

export function useNotifyInterested() {
  return useMutation({
    mutationFn: (campaignId: string) => campaignInterestApi.notifyInterested(campaignId),
  });
}
