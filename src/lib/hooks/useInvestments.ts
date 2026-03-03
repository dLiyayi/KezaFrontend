"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { investmentsApi } from "@/lib/api/investments";
import { InvestmentRequest, AutoInvestPreferences, SignAgreementRequest } from "@/lib/types";

export function usePortfolio() {
  return useQuery({
    queryKey: ["portfolio"],
    queryFn: () => investmentsApi.getPortfolio(),
  });
}

export function useMyInvestments(page = 0, size = 10) {
  return useQuery({
    queryKey: ["investments", "my", page, size],
    queryFn: () => investmentsApi.getMyInvestments(page, size),
  });
}

export function useCreateInvestment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InvestmentRequest) => investmentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });
}

export function useCancelInvestment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => investmentsApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });
}

export function useInvestmentTimeline(investmentId: string) {
  return useQuery({
    queryKey: ["investment", investmentId, "timeline"],
    queryFn: () => investmentsApi.getTimeline(investmentId),
    enabled: !!investmentId,
  });
}

export function useActivityFeed(page = 0, size = 20) {
  return useQuery({
    queryKey: ["investments", "activity", page, size],
    queryFn: () => investmentsApi.getActivity(page, size),
  });
}

export function useCampaignInvestments(campaignId: string, page = 0, size = 20) {
  return useQuery({
    queryKey: ["investments", "campaign", campaignId, page, size],
    queryFn: () => investmentsApi.getCampaignInvestments(campaignId, page, size),
    enabled: !!campaignId,
  });
}

export function useExportPortfolio() {
  return useMutation({
    mutationFn: () => investmentsApi.exportPortfolio(),
  });
}

export function usePaymentStatus(providerReference: string) {
  return useQuery({
    queryKey: ["payment", "status", providerReference],
    queryFn: () => investmentsApi.checkPaymentStatus(providerReference),
    enabled: !!providerReference,
  });
}

export function useAutoInvestPreferences() {
  return useQuery({
    queryKey: ["auto-invest"],
    queryFn: () => investmentsApi.getAutoInvest(),
  });
}

export function useUpdateAutoInvest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AutoInvestPreferences) => investmentsApi.updateAutoInvest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auto-invest"] });
    },
  });
}

export function useEnableAutoInvest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => investmentsApi.enableAutoInvest(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auto-invest"] });
    },
  });
}

export function useDisableAutoInvest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => investmentsApi.disableAutoInvest(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auto-invest"] });
    },
  });
}

export function useDeleteAutoInvest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => investmentsApi.deleteAutoInvest(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auto-invest"] });
    },
  });
}

export function useInvestmentCertificate(investmentId: string) {
  return useQuery({
    queryKey: ["investment", investmentId, "certificate"],
    queryFn: () => investmentsApi.getCertificate(investmentId),
    enabled: !!investmentId,
  });
}

export function useSubscriptionAgreement(investmentId: string) {
  return useQuery({
    queryKey: ["investment", investmentId, "agreement"],
    queryFn: () => investmentsApi.getAgreement(investmentId),
    enabled: !!investmentId,
  });
}

export function useSignAgreement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ investmentId, data }: { investmentId: string; data: SignAgreementRequest }) =>
      investmentsApi.signAgreement(investmentId, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["investment", variables.investmentId, "agreement"] });
    },
  });
}

export function useCountersignAgreement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ investmentId, agreementId, documentUrl }: { investmentId: string; agreementId: string; documentUrl?: string }) =>
      investmentsApi.countersignAgreement(investmentId, agreementId, documentUrl),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["investment", variables.investmentId, "agreement"] });
    },
  });
}
