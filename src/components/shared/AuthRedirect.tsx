"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";

/**
 * Redirects authenticated users from public pages to their role-based dashboard.
 */
export function AuthRedirect() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      const redirectMap: Record<string, string> = {
        ADMIN: "/admin",
        SUPER_ADMIN: "/admin",
        ISSUER: "/issuer",
        INVESTOR: "/investor",
      };
      const target = redirectMap[user.userType];
      if (target) {
        router.push(target);
      }
    }
  }, [user, isAuthenticated, router]);

  return null;
}
