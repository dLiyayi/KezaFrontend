import apiClient from "./client";
import { Document as DocType, ApiResponse } from "@/lib/types";

export const documentsApi = {
  upload: async (file: File, type: string, entityId?: string): Promise<DocType> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    if (entityId) formData.append("entityId", entityId);
    const response = await apiClient.post<ApiResponse<DocType>>("/documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data;
  },

  getByEntity: async (entityId: string): Promise<DocType[]> => {
    const response = await apiClient.get<ApiResponse<DocType[]>>(`/documents/entity/${entityId}`);
    return response.data.data;
  },
};
