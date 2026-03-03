"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  Lock,
  Unlock,
  Loader2,
} from "lucide-react";
import type { KycStatus, AccountStatus, User } from "@/lib/types";

const kycStatusVariant: Record<KycStatus, "default" | "success" | "warning" | "destructive" | "info" | "secondary"> = {
  NOT_STARTED: "secondary",
  PENDING: "warning",
  IN_REVIEW: "info",
  APPROVED: "success",
  REJECTED: "destructive",
};

const accountStatusVariant: Record<AccountStatus, "success" | "destructive" | "secondary"> = {
  ACTIVE: "success",
  SUSPENDED: "destructive",
  DEACTIVATED: "secondary",
};

const fallbackUsers: User[] = [
  {
    id: "1",
    firstName: "James",
    lastName: "Kamau",
    email: "james.kamau@example.com",
    phone: "+254711000001",
    userType: "INVESTOR",
    kycStatus: "APPROVED",
    accountStatus: "ACTIVE",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: false,
    preferredLanguage: "en",
    createdAt: "2024-11-15T10:00:00Z",
    updatedAt: "2024-11-15T10:00:00Z",
  },
  {
    id: "2",
    firstName: "Amina",
    lastName: "Odhiambo",
    email: "amina.o@example.com",
    phone: "+254711000002",
    userType: "ISSUER",
    kycStatus: "PENDING",
    accountStatus: "ACTIVE",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: true,
    preferredLanguage: "en",
    createdAt: "2024-12-01T08:30:00Z",
    updatedAt: "2024-12-01T08:30:00Z",
  },
  {
    id: "3",
    firstName: "David",
    lastName: "Mutua",
    email: "d.mutua@example.com",
    phone: "+254711000003",
    userType: "INVESTOR",
    kycStatus: "IN_REVIEW",
    accountStatus: "ACTIVE",
    emailVerified: true,
    phoneVerified: false,
    twoFactorEnabled: false,
    preferredLanguage: "en",
    createdAt: "2025-01-10T14:00:00Z",
    updatedAt: "2025-01-10T14:00:00Z",
  },
  {
    id: "4",
    firstName: "Faith",
    lastName: "Wanjiku",
    email: "faith.w@example.com",
    phone: "+254711000004",
    userType: "INVESTOR",
    kycStatus: "REJECTED",
    accountStatus: "SUSPENDED",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: false,
    preferredLanguage: "en",
    createdAt: "2025-01-20T09:15:00Z",
    updatedAt: "2025-01-20T09:15:00Z",
  },
  {
    id: "5",
    firstName: "Peter",
    lastName: "Njoroge",
    email: "p.njoroge@example.com",
    phone: "+254711000005",
    userType: "ISSUER",
    kycStatus: "NOT_STARTED",
    accountStatus: "ACTIVE",
    emailVerified: false,
    phoneVerified: false,
    twoFactorEnabled: false,
    preferredLanguage: "en",
    createdAt: "2025-02-05T16:45:00Z",
    updatedAt: "2025-02-05T16:45:00Z",
  },
];

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [kycFilter, setKycFilter] = useState<string>("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users", page, kycFilter],
    queryFn: () =>
      adminApi.getUsers(page, 20, kycFilter !== "ALL" ? { kycStatus: kycFilter } : undefined),
  });

  const approveKyc = useMutation({
    mutationFn: (userId: string) => adminApi.approveKyc(userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const rejectKyc = useMutation({
    mutationFn: (userId: string) => adminApi.rejectKyc(userId, "Rejected by admin"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const activateUser = useMutation({
    mutationFn: (id: string) => adminApi.activateUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const deactivateUser = useMutation({
    mutationFn: (id: string) => adminApi.deactivateUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const lockUser = useMutation({
    mutationFn: (id: string) => adminApi.lockUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const unlockUser = useMutation({
    mutationFn: (id: string) => adminApi.unlockUser(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });

  const users = data?.content ?? fallbackUsers;
  const totalPages = data?.totalPages ?? 1;

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      searchQuery === "" ||
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <Card className="bg-white shadow-sm border-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-keza-navy-800">
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search users by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={kycFilter} onValueChange={setKycFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="KYC Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="NOT_STARTED">Not Started</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="IN_REVIEW">In Review</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>KYC Status</TableHead>
                  <TableHead>Account Status</TableHead>
                  <TableHead>Joined Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}>
                          <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-gray-500">
                      No users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.firstName} {user.lastName}
                      </TableCell>
                      <TableCell className="text-gray-600">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {user.userType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={kycStatusVariant[user.kycStatus]}>
                          {user.kycStatus.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.accountStatus ? accountStatusVariant[user.accountStatus] : "secondary"}>
                          {user.accountStatus ?? "N/A"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          {(user.kycStatus === "PENDING" || user.kycStatus === "IN_REVIEW") && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => approveKyc.mutate(user.id)}
                                disabled={approveKyc.isPending}
                                title="Approve KYC"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => rejectKyc.mutate(user.id)}
                                disabled={rejectKyc.isPending}
                                title="Reject KYC"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {user.accountStatus === "ACTIVE" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-orange-500 hover:text-orange-600 hover:bg-orange-50"
                              onClick={() => deactivateUser.mutate(user.id)}
                              disabled={deactivateUser.isPending}
                              title="Deactivate User"
                            >
                              <UserX className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() => activateUser.mutate(user.id)}
                              disabled={activateUser.isPending}
                              title="Activate User"
                            >
                              <UserCheck className="h-4 w-4" />
                            </Button>
                          )}
                          {user.accountStatus === "SUSPENDED" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                              onClick={() => unlockUser.mutate(user.id)}
                              disabled={unlockUser.isPending}
                              title="Unlock User"
                            >
                              <Unlock className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => lockUser.mutate(user.id)}
                              disabled={lockUser.isPending}
                              title="Lock User"
                            >
                              <Lock className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-500">
              Page {page + 1} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
