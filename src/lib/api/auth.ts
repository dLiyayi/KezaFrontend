import apiClient from "./client";
import { AuthResponse, LoginRequest, RegisterRequest, ApiResponse, User, AuthTokens, UpdateProfileRequest, ChangePasswordRequest } from "@/lib/types";

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>("/auth/login", data);
    return response.data.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>("/auth/register", data);
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post("/auth/logout");
  },

  forgotPassword: async (email: string): Promise<void> => {
    await apiClient.post("/auth/forgot-password", { email });
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await apiClient.post("/auth/reset-password", { token, newPassword });
  },

  verifyOtp: async (email: string, otp: string): Promise<AuthResponse> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>("/auth/verify-otp", { email, otp });
    return response.data.data;
  },

  resendOtp: async (email: string): Promise<void> => {
    await apiClient.post("/auth/resend-otp", { email });
  },

  getProfile: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>("/users/me");
    return response.data.data;
  },

  refreshToken: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await apiClient.post<ApiResponse<AuthTokens>>("/auth/refresh", { refreshToken });
    return response.data.data;
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<User> => {
    const response = await apiClient.put<ApiResponse<User>>("/users/me", data);
    return response.data.data;
  },

  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    await apiClient.put("/users/me/password", data);
  },

  loginWithKcb: () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
    window.location.href = `${baseUrl}/auth/kcb/authorize`;
  },
};
