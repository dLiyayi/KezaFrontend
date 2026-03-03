"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { kycApi } from "@/lib/api/kyc";

export function useKycDocuments() {
  return useQuery({
    queryKey: ["kyc", "documents"],
    queryFn: () => kycApi.getDocuments(),
  });
}

export function useUploadKycDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, documentType }: { file: File; documentType: string }) =>
      kycApi.uploadDocument(file, documentType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kyc", "documents"] });
    },
  });
}

export function useKycDocumentUrl(id: string) {
  return useQuery({
    queryKey: ["kyc", "document", id, "url"],
    queryFn: () => kycApi.getDocumentUrl(id),
    enabled: !!id,
  });
}

export function useReviewKycDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, approved, reason }: { id: string; approved: boolean; reason?: string }) =>
      kycApi.reviewDocument(id, approved, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kyc"] });
    },
  });
}

export function usePendingKycDocuments() {
  return useQuery({
    queryKey: ["kyc", "documents", "pending"],
    queryFn: () => kycApi.getPendingDocuments(),
  });
}
