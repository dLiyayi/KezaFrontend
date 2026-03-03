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
  UserPlus,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  ClipboardCheck,
} from "lucide-react";
import Link from "next/link";
import type { CampaignStatus, Campaign } from "@/lib/types";

const statusVariant: Record<
  string,
  "default" | "success" | "warning" | "destructive" | "info" | "secondary"
> = {
  DRAFT: "secondary",
  SUBMITTED: "info",
  IN_REVIEW: "warning",
  APPROVED: "success",
  LIVE: "default",
  FUNDED: "success",
  CLOSED: "secondary",
  REJECTED: "destructive",
  CANCELLED: "secondary",
};

function riskScoreColor(score: number | undefined): string {
  if (!score) return "text-gray-400";
  if (score <= 30) return "text-green-600";
  if (score <= 60) return "text-yellow-600";
  return "text-red-600";
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

const fallbackCampaigns: Campaign[] = [] as Campaign[];
const _exampleCampaigns: Campaign[] = [
  {
    id: "1",
    companyName: "Sokoni Technologies",
    title: "Sokoni Series A",
    description: "",
    tagline: "E-commerce platform for East African SMEs",
    industry: "TECHNOLOGY",
    offeringType: "EQUITY",
    status: "IN_REVIEW",
    targetAmount: 500000,
    minInvestment: 100,
    maxInvestment: 50000,
    raisedAmount: 320000,
    investorCount: 145,
    sharePrice: 50,
    totalShares: 10000,
    valuation: 5000000,
    startDate: "2025-01-15T00:00:00Z",
    endDate: "2025-04-15T00:00:00Z",
    issuerId: "u1",
    issuerName: "Sokoni Ltd",
    aiRiskScore: 28,
    media: [],
    teamMembers: [],
    updates: [],
    createdAt: "2025-01-10T00:00:00Z",
    updatedAt: "2025-01-10T00:00:00Z",
  },
  {
    id: "2",
    companyName: "AgroHub Kenya",
    title: "AgroHub Seed Round",
    description: "",
    tagline: "Agricultural supply chain platform",
    industry: "AGRICULTURE",
    offeringType: "CONVERTIBLE_NOTE",
    status: "SUBMITTED",
    targetAmount: 250000,
    minInvestment: 50,
    maxInvestment: 25000,
    raisedAmount: 0,
    investorCount: 0,
    sharePrice: 25,
    totalShares: 10000,
    valuation: 2000000,
    startDate: "2025-02-01T00:00:00Z",
    endDate: "2025-05-01T00:00:00Z",
    issuerId: "u2",
    issuerName: "AgroHub Ltd",
    aiRiskScore: 45,
    media: [],
    teamMembers: [],
    updates: [],
    createdAt: "2025-01-25T00:00:00Z",
    updatedAt: "2025-01-25T00:00:00Z",
  },
  {
    id: "3",
    companyName: "MediConnect",
    title: "MediConnect Pre-Series A",
    description: "",
    tagline: "Telemedicine for rural communities",
    industry: "HEALTHCARE",
    offeringType: "SAFE",
    status: "LIVE",
    targetAmount: 1000000,
    minInvestment: 200,
    maxInvestment: 100000,
    raisedAmount: 680000,
    investorCount: 312,
    sharePrice: 100,
    totalShares: 10000,
    valuation: 8000000,
    startDate: "2024-12-01T00:00:00Z",
    endDate: "2025-03-01T00:00:00Z",
    issuerId: "u3",
    issuerName: "MediConnect Ltd",
    aiRiskScore: 15,
    media: [],
    teamMembers: [],
    updates: [],
    createdAt: "2024-11-20T00:00:00Z",
    updatedAt: "2024-11-20T00:00:00Z",
  },
  {
    id: "4",
    companyName: "SolarNow East Africa",
    title: "SolarNow Expansion",
    description: "",
    tagline: "Pay-as-you-go solar energy solutions",
    industry: "ENERGY",
    offeringType: "EQUITY",
    status: "APPROVED",
    targetAmount: 750000,
    minInvestment: 150,
    maxInvestment: 75000,
    raisedAmount: 0,
    investorCount: 0,
    sharePrice: 75,
    totalShares: 10000,
    valuation: 6000000,
    startDate: "2025-03-01T00:00:00Z",
    endDate: "2025-06-01T00:00:00Z",
    issuerId: "u4",
    issuerName: "SolarNow Ltd",
    aiRiskScore: 32,
    media: [],
    teamMembers: [],
    updates: [],
    createdAt: "2025-02-01T00:00:00Z",
    updatedAt: "2025-02-01T00:00:00Z",
  },
];

export default function CampaignsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "campaigns", page],
    queryFn: () => adminApi.getCampaigns(page, 20),
  });

  const startReview = useMutation({
    mutationFn: (id: string) => adminApi.startReview(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }),
  });

  const approveCampaign = useMutation({
    mutationFn: (id: string) => adminApi.approveCampaign(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }),
  });

  const rejectCampaign = useMutation({
    mutationFn: (id: string) => adminApi.rejectCampaign(id, "Rejected by admin"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }),
  });

  const goLive = useMutation({
    mutationFn: (id: string) => adminApi.goLive(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] }),
  });

  const campaigns = data?.content ?? fallbackCampaigns;
  const totalPages = data?.totalPages ?? 1;

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesSearch =
      searchQuery === "" ||
      c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <Card className="bg-white shadow-sm border-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-keza-navy-800">
            Campaign Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search campaigns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="SUBMITTED">Submitted</SelectItem>
                <SelectItem value="IN_REVIEW">In Review</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="LIVE">Live</SelectItem>
                <SelectItem value="FUNDED">Funded</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Company Name</TableHead>
                  <TableHead>Campaign Type</TableHead>
                  <TableHead>Funding Goal</TableHead>
                  <TableHead>Raised</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}>
                          <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredCampaigns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-gray-500">
                      No campaigns found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCampaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{campaign.companyName}</p>
                          <p className="text-xs text-gray-500">{campaign.tagline}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {campaign.offeringType?.replace(/_/g, " ") ?? "N/A"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(campaign.targetAmount)}
                      </TableCell>
                      <TableCell>
                        <div>
                          <span className="font-medium">
                            {formatCurrency(campaign.raisedAmount)}
                          </span>
                          <span className="text-xs text-gray-500 ml-1">
                            ({Math.round((campaign.raisedAmount / campaign.targetAmount) * 100)}%)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[campaign.status]}>
                          {campaign.status.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={`font-semibold ${riskScoreColor(campaign.aiRiskScore)}`}>
                          {campaign.aiRiskScore ?? "N/A"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" title="View Campaign" asChild>
                            <Link href={`/admin/due-diligence/${campaign.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          {campaign.status === "SUBMITTED" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                              onClick={() => startReview.mutate(campaign.id)}
                              disabled={startReview.isPending}
                              title="Start Review"
                            >
                              <ClipboardCheck className="h-4 w-4" />
                            </Button>
                          )}
                          {campaign.status === "IN_REVIEW" && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => approveCampaign.mutate(campaign.id)}
                                disabled={approveCampaign.isPending}
                                title="Approve"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => rejectCampaign.mutate(campaign.id)}
                                disabled={rejectCampaign.isPending}
                                title="Reject"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {campaign.status === "APPROVED" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                              onClick={() => goLive.mutate(campaign.id)}
                              disabled={goLive.isPending}
                              title="Go Live"
                            >
                              <PlayCircle className="h-4 w-4" />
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
