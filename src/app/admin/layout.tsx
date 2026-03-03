"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/stores/authStore";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Home,
  User,
  Users,
  Megaphone,
  ShieldCheck,
  Scale,
  AlertTriangle,
  Settings,
  Search,
  Menu,
  X,
  LogOut,
  FileText,
  CreditCard,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/lib/hooks/useAuth";

const sidebarNavItems = [
  { label: "Dashboard", href: "/admin", icon: Home },
  { label: "Profile", href: "/admin/profile", icon: User },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Campaigns", href: "/admin/campaigns", icon: Megaphone },
  { label: "Issuer Applications", href: "/admin/issuer-applications", icon: FileText },
  { label: "Investor Accounts", href: "/admin/investor-accounts", icon: CreditCard },
  { label: "Due Diligence", href: "/admin/due-diligence", icon: ShieldCheck },
  { label: "Compliance", href: "/admin/compliance", icon: Scale },
  { label: "Fraud Alerts", href: "/admin/fraud", icon: AlertTriangle },
  { label: "Announcements", href: "/admin/announcements", icon: Bell },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const dateRangeOptions = [
  "Last 24 Hours",
  "Last Weeks",
  "Last Months",
  "Last Years",
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dateRange, setDateRange] = useState("Last Months");
  const logoutMutation = useLogout();

  // Redirect non-admin users to their correct dashboard
  useEffect(() => {
    if (!_hasHydrated) return; // Wait for Zustand to load from localStorage
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user && user.userType !== "ADMIN" && user.userType !== "SUPER_ADMIN") {
      const redirectMap: Record<string, string> = {
        ISSUER: "/issuer",
        INVESTOR: "/investor",
      };
      router.push(redirectMap[user.userType] || "/");
    }
  }, [user, isAuthenticated, _hasHydrated, router]);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin" || pathname === "/admin/";
    return pathname.startsWith(href);
  };

  const currentPageTitle = () => {
    const match = sidebarNavItems.find((item) => isActive(item.href));
    return match?.label ?? "Dashboard";
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-keza-navy-800 text-white transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* User section */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10">
          <Avatar className="h-10 w-10 bg-keza-green-500">
            <AvatarFallback className="bg-keza-green-500 text-white font-semibold">
              {user ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}` : "KA"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">
              {user ? `${user.firstName} ${user.lastName}` : "Keza Admin"}
            </p>
            <p className="text-xs text-white/60 truncate">
              {user?.email ?? "admin@keza.co"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white/70 hover:text-white hover:bg-white/10"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
          >
            <LogOut className="h-4 w-4" />
          </Button>
          <button
            className="lg:hidden text-white/70 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <Input
              placeholder="Search..."
              className="bg-white/10 border-white/10 text-white placeholder:text-white/40 pl-9 h-9 text-sm focus-visible:ring-keza-green-500"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 space-y-1">
          {sidebarNavItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-white text-keza-navy-800"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10">
          <p className="text-xs text-white/40">Keza Admin Panel v1.0</p>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-bold text-keza-navy-800">
              {currentPageTitle()}
            </h1>
          </div>

          <div className="hidden sm:flex items-center gap-1 rounded-lg bg-gray-100 p-1">
            {dateRangeOptions.map((option) => (
              <button
                key={option}
                onClick={() => setDateRange(option)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                  dateRange === option
                    ? "bg-keza-navy-800 text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
