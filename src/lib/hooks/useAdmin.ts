"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { UpdateDdCheckRequest } from "@/lib/types";

// Dashboard
export function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminApi.getDashboardStats(),
  });
}

// Users
export function useAdminUsers(page = 0, size = 20, filters?: Record<string, string>) {
  return useQuery({
    queryKey: ["admin", "users", page, size, filters],
    queryFn: () => adminApi.getUsers(page, size, filters),
  });
}

export function useAdminUser(id: string) {
  return useQuery({
    queryKey: ["admin", "user", id],
    queryFn: () => adminApi.getUserById(id),
    enabled: !!id,
  });
}

export function useActivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.activateUser(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

export function useDeactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deactivateUser(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

export function useLockUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.lockUser(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

export function useUnlockUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.unlockUser(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

export function useAssignRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, roleName }: { id: string; roleName: string }) => adminApi.assignRole(id, roleName),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

export function useRemoveRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, roleName }: { id: string; roleName: string }) => adminApi.removeRole(id, roleName),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

// KYC
export function useApproveKyc() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.approveKyc(userId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

export function useRejectKyc() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) => adminApi.rejectKyc(userId, reason),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); },
  });
}

export function useAdminKycDocuments(page = 0, size = 20) {
  return useQuery({
    queryKey: ["admin", "kyc", "documents", page, size],
    queryFn: () => adminApi.getKycDocuments(page, size),
  });
}

// Campaigns
export function useAdminCampaigns(page = 0, size = 20) {
  return useQuery({
    queryKey: ["admin", "campaigns", page, size],
    queryFn: () => adminApi.getCampaigns(page, size),
  });
}

export function useAdminCampaign(id: string) {
  return useQuery({
    queryKey: ["admin", "campaign", id],
    queryFn: () => adminApi.getCampaignById(id),
    enabled: !!id,
  });
}

export function useApproveCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.approveCampaign(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }); },
  });
}

export function useRejectCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApi.rejectCampaign(id, reason),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }); },
  });
}

export function useAssignReviewer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reviewerId }: { id: string; reviewerId: string }) => adminApi.assignReviewer(id, reviewerId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }); },
  });
}

// Due Diligence
export function useDueDiligenceReport(campaignId: string) {
  return useQuery({
    queryKey: ["admin", "due-diligence", "report", campaignId],
    queryFn: () => adminApi.getDueDiligenceReport(campaignId),
    enabled: !!campaignId,
  });
}

export function useDdChecks(campaignId: string) {
  return useQuery({
    queryKey: ["admin", "due-diligence", "checks", campaignId],
    queryFn: () => adminApi.getDdChecks(campaignId),
    enabled: !!campaignId,
  });
}

export function useUpdateDdCheck() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ checkId, data }: { checkId: string; data: UpdateDdCheckRequest }) =>
      adminApi.updateDdCheck(checkId, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "due-diligence"] }); },
  });
}

export function useGenerateDdReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: string) => adminApi.generateDdReport(campaignId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "due-diligence"] }); },
  });
}

// Fraud
export function useFraudAlerts() {
  return useQuery({
    queryKey: ["admin", "fraud-alerts"],
    queryFn: () => adminApi.getFraudAlerts(),
  });
}

export function useFraudAlert(id: string) {
  return useQuery({
    queryKey: ["admin", "fraud-alert", id],
    queryFn: () => adminApi.getFraudAlertById(id),
    enabled: !!id,
  });
}

export function useUpdateFraudAlertStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminApi.updateFraudAlertStatus(id, status),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "fraud-alerts"] }); },
  });
}

// Analytics
export function useAnalyticsOverview() {
  return useQuery({
    queryKey: ["admin", "analytics", "overview"],
    queryFn: () => adminApi.getAnalyticsOverview(),
  });
}

export function useInvestmentAnalytics() {
  return useQuery({
    queryKey: ["admin", "analytics", "investments"],
    queryFn: () => adminApi.getInvestmentAnalytics(),
  });
}

export function useCampaignAnalytics() {
  return useQuery({
    queryKey: ["admin", "analytics", "campaigns"],
    queryFn: () => adminApi.getCampaignAnalytics(),
  });
}

export function useUserAnalytics() {
  return useQuery({
    queryKey: ["admin", "analytics", "users"],
    queryFn: () => adminApi.getUserAnalytics(),
  });
}

// Refund
export function useProcessRefund() {
  return useMutation({
    mutationFn: ({ transactionId, reason }: { transactionId: string; reason?: string }) =>
      adminApi.processRefund(transactionId, reason),
  });
}
