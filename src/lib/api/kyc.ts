import apiClient from "./client";
import { KycDocument, ApiResponse } from "@/lib/types";

export const kycApi = {
  uploadDocument: async (file: File, documentType: string): Promise<KycDocument> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", documentType);
    const response = await apiClient.post<ApiResponse<KycDocument>>(
      "/kyc/documents",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data.data;
  },

  getDocuments: async (): Promise<KycDocument[]> => {
    const response = await apiClient.get<ApiResponse<KycDocument[]>>("/kyc/documents");
    return response.data.data;
  },

  getDocumentUrl: async (id: string): Promise<string> => {
    const response = await apiClient.get<ApiResponse<string>>(`/kyc/documents/${id}/url`);
    return response.data.data;
  },

  reviewDocument: async (id: string, approved: boolean, reason?: string): Promise<KycDocument> => {
    const response = await apiClient.post<ApiResponse<KycDocument>>(`/kyc/admin/documents/${id}/review`, { approved, reason });
    return response.data.data;
  },

  getPendingDocuments: async (): Promise<KycDocument[]> => {
    const response = await apiClient.get<ApiResponse<KycDocument[]>>("/kyc/admin/documents/pending");
    return response.data.data;
  },
};
