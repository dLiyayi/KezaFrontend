import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { AuthTokens, ApiError } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

// --- snake_case ↔ camelCase key transformation helpers ---

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}

function transformKeys(obj: unknown, fn: (key: string) => string): unknown {
  if (Array.isArray(obj)) {
    return obj.map((item) => transformKeys(item, fn));
  }
  if (obj !== null && typeof obj === "object" && !(obj instanceof Date) && !(obj instanceof File) && !(obj instanceof Blob)) {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([key, value]) => [
        fn(key),
        transformKeys(value, fn),
      ])
    );
  }
  return obj;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const tokens = localStorage.getItem("keza_tokens");
      if (tokens) {
        const { accessToken } = JSON.parse(tokens) as AuthTokens;
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }
    // Convert camelCase request body keys → snake_case
    if (config.data && !(config.data instanceof FormData)) {
      config.data = transformKeys(config.data, camelToSnake);
    }
    // Convert camelCase query params → snake_case
    if (config.params) {
      config.params = transformKeys(config.params, camelToSnake);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    // Skip key transformation for Blob responses (e.g. CSV export)
    if (response.data instanceof Blob) {
      return response;
    }
    // Convert snake_case response data keys → camelCase
    if (response.data) {
      response.data = transformKeys(response.data, snakeToCamel);
    }
    return response;
  },
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Skip token refresh for auth endpoints — a 401 there means bad credentials, not an expired token
    const isAuthEndpoint = originalRequest.url?.startsWith("/auth/");
    const status = error.response?.status;
    if ((status === 401 || status === 403) && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const tokens = localStorage.getItem("keza_tokens");
        if (!tokens) throw new Error("No refresh token");

        const { refreshToken } = JSON.parse(tokens) as AuthTokens;
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const newTokens: AuthTokens = response.data.data;

        localStorage.setItem("keza_tokens", JSON.stringify(newTokens));
        processQueue(null, newTokens.accessToken);
        originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, null);
        localStorage.removeItem("keza_tokens");
        localStorage.removeItem("keza_user");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Extract backend error message and reject with a readable Error
    const data = error.response?.data as Record<string, unknown> | undefined;
    const backendMessage =
      (data?.message as string) ||
      ((data?.error as Record<string, unknown>)?.message as string) ||
      error.message;
    return Promise.reject(new Error(backendMessage));
  }
);

export default apiClient;
