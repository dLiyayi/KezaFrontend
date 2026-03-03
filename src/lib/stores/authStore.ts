import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, AuthTokens, UserRole } from "@/lib/types";

/**
 * Normalize a user object to ensure `userType` is always set.
 * Handles backends that return `role` instead of `user_type`,
 * and old persisted state that may have `role` instead of `userType`.
 */
function normalizeUser(user: User): User {
  if (!user.userType) {
    const raw = user as unknown as Record<string, unknown>;
    const roles = raw.roles as string[] | undefined;
    const fallback = ((raw.role as string) ?? roles?.[0] ?? "INVESTOR") as UserRole;
    return { ...user, userType: fallback };
  }
  return user;
}

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  setAuth: (user: User, tokens: AuthTokens) => void;
  setUser: (user: User) => void;
  logout: () => void;
  setHasHydrated: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      _hasHydrated: false,
      setAuth: (user, tokens) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("keza_tokens", JSON.stringify(tokens));
        }
        set({ user: normalizeUser(user), tokens, isAuthenticated: true });
      },
      setUser: (user) => set({ user: normalizeUser(user) }),
      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("keza_tokens");
        }
        set({ user: null, tokens: null, isAuthenticated: false });
      },
      setHasHydrated: (v) => set({ _hasHydrated: v }),
    }),
    {
      name: "keza-auth",
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // Normalize user on rehydration (handles old persisted data)
        if (state?.user) {
          state.user = normalizeUser(state.user);
        }
        state?.setHasHydrated(true);
      },
    }
  )
);
