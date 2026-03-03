"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { disbursementsApi } from "@/lib/api/disbursements";
import { FundDisbursementRequest } from "@/lib/types";

export function useDisbursements(campaignId: string) {
  return useQuery({
    queryKey: ["disbursements", campaignId],
    queryFn: () => disbursementsApi.getDisbursements(campaignId),
    enabled: !!campaignId,
  });
}

export function useRequestDisbursement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, data }: { campaignId: string; data: FundDisbursementRequest }) =>
      disbursementsApi.requestDisbursement(campaignId, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["disbursements", variables.campaignId] });
    },
  });
}

export function useProcessDisbursement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, id, approved }: { campaignId: string; id: string; approved: boolean }) =>
      disbursementsApi.processDisbursement(campaignId, id, approved),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["disbursements", variables.campaignId] });
    },
  });
}
