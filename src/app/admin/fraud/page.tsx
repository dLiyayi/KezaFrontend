"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  Search as SearchIcon,
  Eye,
  XCircle,
  ArrowUpCircle,
  Shield,
} from "lucide-react";
import type { AiFraudAlert } from "@/lib/types";

const severityConfig: Record<
  AiFraudAlert["severity"],
  { variant: "secondary" | "info" | "warning" | "destructive"; color: string }
> = {
  LOW: { variant: "info", color: "border-l-blue-500" },
  MEDIUM: { variant: "warning", color: "border-l-yellow-500" },
  HIGH: { variant: "destructive", color: "border-l-orange-500" },
  CRITICAL: { variant: "destructive", color: "border-l-red-600" },
};

const statusConfig: Record<
  AiFraudAlert["status"],
  "default" | "secondary" | "warning" | "success"
> = {
  NEW: "default",
  INVESTIGATING: "warning",
  RESOLVED: "success",
  DISMISSED: "secondary",
};

const fallbackAlerts: AiFraudAlert[] = [
  {
    id: "fa-1",
    type: "Account Takeover",
    severity: "CRITICAL",
    description:
      "Multiple failed login attempts followed by successful login from new IP address and immediate withdrawal request. Geolocation mismatch detected.",
    userId: "u-234",
    status: "NEW",
    createdAt: "2025-02-20T14:30:00Z",
  },
  {
    id: "fa-2",
    type: "Suspicious Investment Pattern",
    severity: "HIGH",
    description:
      "User made 12 investments across 8 campaigns within 2 hours using different payment methods. Pattern consistent with money laundering behavior.",
    userId: "u-567",
    campaignId: "c-89",
    status: "INVESTIGATING",
    createdAt: "2025-02-20T11:15:00Z",
  },
  {
    id: "fa-3",
    type: "Document Forgery",
    severity: "HIGH",
    description:
      "AI detected potential manipulation in submitted financial statements. Metadata inconsistencies found in uploaded PDF documents.",
    campaignId: "c-45",
    status: "NEW",
    createdAt: "2025-02-19T16:45:00Z",
  },
  {
    id: "fa-4",
    type: "Identity Mismatch",
    severity: "MEDIUM",
    description:
      "KYC selfie does not match the photo on submitted national ID. Facial recognition confidence below threshold at 34%.",
    userId: "u-891",
    status: "NEW",
    createdAt: "2025-02-19T09:20:00Z",
  },
  {
    id: "fa-5",
    type: "Unusual Transaction Volume",
    severity: "MEDIUM",
    description:
      "Campaign received 45 investments in 30 minutes from accounts created in the last 48 hours. Possible coordinated activity.",
    campaignId: "c-23",
    status: "INVESTIGATING",
    createdAt: "2025-02-18T13:00:00Z",
  },
  {
    id: "fa-6",
    type: "Bot Activity Detected",
    severity: "LOW",
    description:
      "Automated browsing pattern detected on campaign pages. Request frequency and navigation pattern consistent with web scraping bot.",
    status: "DISMISSED",
    createdAt: "2025-02-17T10:30:00Z",
  },
  {
    id: "fa-7",
    type: "Duplicate Account",
    severity: "LOW",
    description:
      "New account registered with email and phone number similar to existing suspended account. Possible ban evasion attempt.",
    userId: "u-112",
    status: "RESOLVED",
    createdAt: "2025-02-16T08:15:00Z",
  },
];

export default function FraudPage() {
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");
  const queryClient = useQueryClient();

  const { data: alerts } = useQuery({
    queryKey: ["admin", "fraud-alerts"],
    queryFn: adminApi.getFraudAlerts,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminApi.updateFraudAlertStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "fraud-alerts"] });
    },
  });

  const data = alerts?.length ? alerts : fallbackAlerts;

  const filteredAlerts = data.filter(
    (alert) => severityFilter === "ALL" || alert.severity === severityFilter
  );

  const severityCounts = data.reduce(
    (acc, a) => {
      acc[a.severity] = (acc[a.severity] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const).map((level) => (
          <Card key={level} className="bg-white shadow-sm border-0">
            <CardContent className="p-4 text-center">
              <p className="text-xs font-medium text-gray-500 uppercase">{level}</p>
              <p className="mt-1 text-2xl font-bold text-keza-navy-800">
                {severityCounts[level] || 0}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="bg-white shadow-sm border-0">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg font-semibold text-keza-navy-800 flex items-center gap-2">
              <Shield className="h-5 w-5" />
              AI Fraud Alerts
            </CardTitle>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Severities</SelectItem>
                <SelectItem value="CRITICAL">Critical</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <SearchIcon className="h-12 w-12 mb-3 text-gray-300" />
              <p className="text-sm">No alerts matching the selected filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => {
                const config = severityConfig[alert.severity];
                return (
                  <div
                    key={alert.id}
                    className={`rounded-lg border border-l-4 ${config.color} p-4 hover:bg-gray-50 transition-colors`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge variant={config.variant}>{alert.severity}</Badge>
                          <Badge variant={statusConfig[alert.status]}>{alert.status}</Badge>
                          <span className="text-sm font-semibold text-keza-navy-800">
                            {alert.type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{alert.description}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                          <span>
                            {new Date(alert.createdAt).toLocaleString()}
                          </span>
                          {alert.userId && <span>User: {alert.userId}</span>}
                          {alert.campaignId && <span>Campaign: {alert.campaignId}</span>}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                          title="Investigate"
                          onClick={() => updateStatus.mutate({ id: alert.id, status: "INVESTIGATING" })}
                          disabled={updateStatus.isPending || alert.status === "INVESTIGATING"}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-500 hover:text-gray-600 hover:bg-gray-100"
                          title="Dismiss"
                          onClick={() => updateStatus.mutate({ id: alert.id, status: "DISMISSED" })}
                          disabled={updateStatus.isPending || alert.status === "DISMISSED"}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          title="Resolve"
                          onClick={() => updateStatus.mutate({ id: alert.id, status: "RESOLVED" })}
                          disabled={updateStatus.isPending || alert.status === "RESOLVED"}
                        >
                          <ArrowUpCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
