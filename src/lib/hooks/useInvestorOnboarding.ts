"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { investorOnboardingApi } from "@/lib/api/investorOnboarding";
import { OpenInvestmentAccountRequest, AccreditationRequest } from "@/lib/types";

export function useOnboardingStatus() {
  return useQuery({
    queryKey: ["investor-onboarding", "status"],
    queryFn: () => investorOnboardingApi.getOnboardingStatus(),
  });
}

export function useOpenInvestmentAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: OpenInvestmentAccountRequest) => investorOnboardingApi.openAccount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investor-onboarding"] });
    },
  });
}

export function useInvestmentAccounts() {
  return useQuery({
    queryKey: ["investor-onboarding", "accounts"],
    queryFn: () => investorOnboardingApi.getAccounts(),
  });
}

export function useInvestmentAccountById(id: string) {
  return useQuery({
    queryKey: ["investor-onboarding", "accounts", id],
    queryFn: () => investorOnboardingApi.getAccountById(id),
    enabled: !!id,
  });
}

export function useReviewInvestmentAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved, notes }: { id: string; approved: boolean; notes?: string }) =>
      investorOnboardingApi.reviewAccount(id, approved, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investor-onboarding"] });
    },
  });
}

export function useSubmitAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AccreditationRequest) => investorOnboardingApi.submitAccreditation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investor-onboarding"] });
    },
  });
}

export function useAccreditations() {
  return useQuery({
    queryKey: ["investor-onboarding", "accreditations"],
    queryFn: () => investorOnboardingApi.getAccreditations(),
  });
}

export function useReviewAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved, notes }: { id: string; approved: boolean; notes?: string }) =>
      investorOnboardingApi.reviewAccreditation(id, approved, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investor-onboarding"] });
    },
  });
}
