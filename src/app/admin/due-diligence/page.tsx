"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { ShieldCheck, Eye, Loader2 } from "lucide-react";
import type { Campaign } from "@/lib/types";

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

export default function DueDiligencePage() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "campaigns", "due-diligence"],
    queryFn: () => adminApi.getCampaigns(0, 50),
  });

  const campaigns = data?.content ?? [];

  // Show campaigns that are in review stages
  const reviewCampaigns = campaigns.filter((c: Campaign) => {
    const reviewStatuses: string[] = ["SUBMITTED", "IN_REVIEW", "APPROVED"];
    if (statusFilter !== "ALL") return c.status === statusFilter;
    return reviewStatuses.includes(c.status);
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Due Diligence</h1>
          <p className="text-muted-foreground">Review AI-generated due diligence reports for campaigns</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Review Stages</SelectItem>
            <SelectItem value="SUBMITTED">Submitted</SelectItem>
            <SelectItem value="IN_REVIEW">In Review</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Campaign Due Diligence Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : reviewCampaigns.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No campaigns pending due diligence review.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviewCampaigns.map((campaign: Campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{campaign.companyName}</p>
                        <p className="text-xs text-muted-foreground">{campaign.tagline}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{campaign.offeringType?.replace(/_/g, " ") ?? "N/A"}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(campaign.targetAmount)}</TableCell>
                    <TableCell>
                      <Badge variant={campaign.status === "IN_REVIEW" ? "warning" : campaign.status === "APPROVED" ? "success" : "info"}>
                        {campaign.status.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={`font-semibold ${
                        !campaign.aiRiskScore ? "text-gray-400" :
                        campaign.aiRiskScore <= 30 ? "text-green-600" :
                        campaign.aiRiskScore <= 60 ? "text-yellow-600" : "text-red-600"
                      }`}>
                        {campaign.aiRiskScore ?? "N/A"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/due-diligence/${campaign.id}`}>
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
