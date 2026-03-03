"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { issuerOnboardingApi } from "@/lib/api/issuerOnboarding";
import { IssuerApplicationRequest } from "@/lib/types";

export function useIssuerApply() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IssuerApplicationRequest) => issuerOnboardingApi.apply(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issuer-onboarding"] });
    },
  });
}

export function useMyIssuerApplication() {
  return useQuery({
    queryKey: ["issuer-onboarding", "my-application"],
    queryFn: () => issuerOnboardingApi.getMyApplication(),
  });
}

export function useWithdrawIssuerApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => issuerOnboardingApi.withdrawApplication(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issuer-onboarding"] });
    },
  });
}

export function useIssuerApplications(status?: string, page = 0, size = 20) {
  return useQuery({
    queryKey: ["issuer-onboarding", "applications", status, page, size],
    queryFn: () => issuerOnboardingApi.getApplications(status, page, size),
  });
}

export function useIssuerApplicationById(id: string) {
  return useQuery({
    queryKey: ["issuer-onboarding", "applications", id],
    queryFn: () => issuerOnboardingApi.getApplicationById(id),
    enabled: !!id,
  });
}

export function useReviewIssuerApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved, notes }: { id: string; approved: boolean; notes?: string }) =>
      issuerOnboardingApi.reviewApplication(id, approved, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issuer-onboarding"] });
    },
  });
}

export function useAssignIssuerManager() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, managerId }: { id: string; managerId: string }) =>
      issuerOnboardingApi.assignManager(id, managerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issuer-onboarding"] });
    },
  });
}

export function useUpdateIssuerOnboardingStep() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, stepId, status, notes }: { id: string; stepId: string; status: string; notes?: string }) =>
      issuerOnboardingApi.updateStep(id, stepId, status, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issuer-onboarding"] });
    },
  });
}

export function useIssuerOnboardingProgress(id: string) {
  return useQuery({
    queryKey: ["issuer-onboarding", "applications", id, "progress"],
    queryFn: () => issuerOnboardingApi.getProgress(id),
    enabled: !!id,
  });
}
