"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  PlusCircle,
  Users,
  BarChart3,
  Settings,
  Menu,
  X,
  Bell,
  LogOut,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuthStore } from "@/lib/stores/authStore";
import { useLogout, useProfile } from "@/lib/hooks/useAuth";
import { useUnreadCount } from "@/lib/hooks/useNotifications";
import { cn, getInitials } from "@/lib/utils";

const sidebarItems = [
  { href: "/issuer", label: "Dashboard", icon: LayoutDashboard },
  { href: "/issuer/campaigns", label: "My Campaigns", icon: FolderOpen },
  { href: "/issuer/new-campaign", label: "New Campaign", icon: PlusCircle },
  { href: "/issuer/onboarding", label: "Onboarding", icon: ClipboardList },
  { href: "/issuer/investors", label: "Investor Relations", icon: Users },
  { href: "/issuer/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/issuer/settings", label: "Settings", icon: Settings },
];

export default function IssuerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();
  const logoutMutation = useLogout();
  const { data: unreadCount } = useUnreadCount();
  useProfile(); // Keep user data in sync with backend

  // Redirect non-issuer users to their correct dashboard
  useEffect(() => {
    if (!_hasHydrated) return; // Wait for Zustand to load from localStorage
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user && user.userType !== "ISSUER") {
      const redirectMap: Record<string, string> = {
        ADMIN: "/admin",
        SUPER_ADMIN: "/admin",
        INVESTOR: "/investor",
      };
      router.push(redirectMap[user.userType] || "/");
    }
  }, [user, isAuthenticated, _hasHydrated, router]);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-200 lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E7D32] text-white font-bold">
                K
              </div>
              <span className="text-xl font-bold text-[#2E7D32]">Keza</span>
            </Link>
            <button
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Issuer Badge */}
          <div className="px-6 py-3 border-b bg-[#2E7D32]/5">
            <p className="text-xs font-semibold text-[#2E7D32] uppercase tracking-wider">
              Issuer Portal
            </p>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 py-4">
            <nav className="space-y-1 px-3">
              {sidebarItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/issuer" &&
                    pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[#2E7D32]/10 text-[#2E7D32]"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </ScrollArea>

          {/* User Section */}
          {user && (
            <div className="border-t p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user.profileImageUrl} />
                  <AvatarFallback className="bg-[#2E7D32]/10 text-[#2E7D32] text-xs">
                    {getInitials(user.firstName, user.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Issuer
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between h-16 px-6 border-b bg-white">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {(unreadCount ?? 0) > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center">
                  {(unreadCount ?? 0) > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Button>
            {user && (
              <Avatar className="h-8 w-8 lg:hidden">
                <AvatarImage src={user.profileImageUrl} />
                <AvatarFallback className="bg-[#2E7D32]/10 text-[#2E7D32] text-xs">
                  {getInitials(user.firstName, user.lastName)}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
