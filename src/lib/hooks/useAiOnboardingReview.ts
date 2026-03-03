"use client";
import { useMutation } from "@tanstack/react-query";
import { aiApi } from "@/lib/api/ai";

export function useAiIssuerReview() {
  return useMutation({
    mutationFn: (applicationId: string) => aiApi.reviewIssuerApplication(applicationId),
  });
}

export function useAiInvestorReview() {
  return useMutation({
    mutationFn: (accountId: string) => aiApi.reviewInvestorAccount(accountId),
  });
}

export function useAiStepReview() {
  return useMutation({
    mutationFn: ({ applicationId, stepId }: { applicationId: string; stepId: string }) =>
      aiApi.reviewOnboardingStep(applicationId, stepId),
  });
}
