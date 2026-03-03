"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/stores/authStore";
import { LoginRequest, RegisterRequest, AuthTokens, UserRole, UpdateProfileRequest, ChangePasswordRequest } from "@/lib/types";
import { useRouter } from "next/navigation";

const ROLE_DASHBOARD: Record<string, string> = {
  ADMIN: "/admin",
  SUPER_ADMIN: "/admin",
  ISSUER: "/issuer",
  INVESTOR: "/investor",
};

function extractTokens(data: {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}): AuthTokens {
  return {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    tokenType: data.tokenType,
    expiresIn: data.expiresIn,
  };
}

/**
 * Resolve userType from a user-like object, checking multiple
 * possible field names the backend might use.
 */
export function resolveUserType(raw: Record<string, unknown>): UserRole {
  return (
    (raw.userType as UserRole) ??
    (raw.role as UserRole) ??
    ((raw.roles as string[] | undefined)?.[0] as UserRole) ??
    "INVESTOR"
  );
}

export function useLogin() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: async (data) => {
      const tokens = extractTokens(data);

      // Store tokens first so the profile fetch is authenticated
      if (typeof window !== "undefined") {
        localStorage.setItem("keza_tokens", JSON.stringify(tokens));
      }

      // Fetch full profile from /users/me to get the definitive role
      try {
        const profile = await authApi.getProfile();
        setAuth(profile, tokens);
        router.push(ROLE_DASHBOARD[profile.userType] || "/");
      } catch {
        // Fallback: use whatever the login response gave us
        const userType = resolveUserType(data.user as unknown as Record<string, unknown>);
        const user = { ...data.user, userType };
        setAuth(user, tokens);
        router.push(ROLE_DASHBOARD[userType] || "/");
      }
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      logout();
      queryClient.clear();
      router.push("/");
    },
  });
}

export function useProfile() {
  const { isAuthenticated, setUser } = useAuthStore();

  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const user = await authApi.getProfile();
      setUser(user);
      return user;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => authApi.updateProfile(data),
    onSuccess: (user) => {
      setUser(user);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => authApi.changePassword(data),
  });
}
