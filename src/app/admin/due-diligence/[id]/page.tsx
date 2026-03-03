"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ShieldCheck,
  FileText,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  RefreshCw,
  ArrowLeft,
  Sparkles,
  Building2,
  DollarSign,
  PlayCircle,
} from "lucide-react";
import type { AiDueDiligenceReport, AiDueDiligenceItem, Campaign, CampaignStatus } from "@/lib/types";

const statusColors: Record<CampaignStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-800",
  SUBMITTED: "bg-blue-100 text-blue-800",
  IN_REVIEW: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-emerald-100 text-emerald-800",
  LIVE: "bg-green-100 text-green-800",
  FUNDED: "bg-purple-100 text-purple-800",
  CLOSED: "bg-gray-100 text-gray-800",
  REJECTED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-800",
};

function riskLevelColor(level: string) {
  switch (level) {
    case "LOW":
      return "bg-green-100 text-green-800 border-green-300";
    case "MEDIUM":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "HIGH":
      return "bg-red-100 text-red-800 border-red-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
}

function statusIcon(status: AiDueDiligenceItem["status"]) {
  switch (status) {
    case "PASS":
      return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    case "FAIL":
      return <XCircle className="h-5 w-5 text-red-500" />;
    case "WARNING":
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    case "PENDING":
      return <Clock className="h-5 w-5 text-gray-400" />;
  }
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `KES ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `KES ${(value / 1_000).toFixed(0)}K`;
  return `KES ${value.toLocaleString()}`;
}

export default function DueDiligenceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const campaignId = params.id as string;
  const [actionDone, setActionDone] = useState<string | null>(null);
  const [reportGenerated, setReportGenerated] = useState(false);

  // Fetch campaign details
  const { data: campaign, isLoading: campaignLoading } = useQuery({
    queryKey: ["admin", "campaign", campaignId],
    queryFn: async () => {
      // Fetch from campaigns list and find this one
      const data = await adminApi.getCampaigns(0, 50);
      return data.content.find((c: Campaign) => c.id === campaignId) ?? null;
    },
    enabled: !!campaignId,
  });

  // Auto start-review if campaign is SUBMITTED
  const startReviewMutation = useMutation({
    mutationFn: () => adminApi.startReview(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  useEffect(() => {
    if (campaign?.status === "SUBMITTED" && !startReviewMutation.isPending && !startReviewMutation.isSuccess) {
      startReviewMutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign?.status]);

  // Generate DD report
  const generateMutation = useMutation({
    mutationFn: () => adminApi.generateDdReport(campaignId),
    onSuccess: (data) => {
      setReportGenerated(true);
      queryClient.setQueryData(["admin", "due-diligence", campaignId], data);
    },
  });

  // Fetch existing DD report
  const { data: report, isLoading: reportLoading } = useQuery({
    queryKey: ["admin", "due-diligence", campaignId],
    queryFn: () => adminApi.getDueDiligenceReport(campaignId),
    enabled: !!campaignId,
    retry: false,
  });

  const approveMutation = useMutation({
    mutationFn: () => adminApi.approveCampaign(campaignId),
    onSuccess: () => {
      setActionDone("approved");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => adminApi.rejectCampaign(campaignId, "Failed due diligence review"),
    onSuccess: () => {
      setActionDone("rejected");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  const goLiveMutation = useMutation({
    mutationFn: () => adminApi.goLive(campaignId),
    onSuccess: () => {
      setActionDone("live");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  if (campaignLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" onClick={() => router.push("/admin/due-diligence")}>
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Due Diligence
      </Button>

      {/* Campaign Info Card */}
      {campaign && (
        <Card className="bg-white shadow-sm border-0">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-keza-navy-800">
                <Building2 className="h-5 w-5" />
                {campaign.companyName}
              </CardTitle>
              <Badge className={statusColors[campaign.status as CampaignStatus]}>
                {campaign.status.replace(/_/g, " ")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-sm text-gray-500">Campaign</p>
                <p className="font-medium">{campaign.title}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Industry</p>
                <p className="font-medium">{campaign.industry?.replace(/_/g, " ") ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Offering Type</p>
                <p className="font-medium">{campaign.offeringType?.replace(/_/g, " ") ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Target Amount</p>
                <p className="font-medium flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  {formatCurrency(campaign.targetAmount)}
                </p>
              </div>
            </div>
            {campaign.tagline && (
              <p className="text-sm text-gray-600 mt-3 italic">{campaign.tagline}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Generate Report CTA (if no report yet) */}
      {!report && !reportLoading && (
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="flex items-center gap-4 py-6">
            <Sparkles className="h-8 w-8 text-purple-600 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-purple-800">AI Due Diligence Analysis</p>
              <p className="text-sm text-purple-700">
                Generate an AI-powered due diligence report analyzing this campaign across financial, legal, team, market, and documentation dimensions.
              </p>
            </div>
            <Button
              className="bg-purple-600 hover:bg-purple-700"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Generate AI Report
            </Button>
          </CardContent>
        </Card>
      )}

      {reportLoading && (
        <div className="space-y-6">
          <Skeleton className="h-48 rounded-lg" />
          <Skeleton className="h-96 rounded-lg" />
        </div>
      )}

      {report && (
        <>
          {/* Report Summary & Risk Score */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="bg-white shadow-sm border-0 lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-keza-navy-800">
                  <ShieldCheck className="h-6 w-6" />
                  AI Due Diligence Report
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-sm text-gray-500">Report ID</p>
                    <p className="font-medium text-keza-navy-800">{report.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Generated</p>
                    <p className="font-medium text-keza-navy-800">
                      {new Date(report.generatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Categories</p>
                    <p className="font-medium text-keza-navy-800">{report.categories.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Items</p>
                    <p className="font-medium text-keza-navy-800">
                      {report.categories.reduce((sum, c) => sum + c.items.length, 0)}
                    </p>
                  </div>
                </div>

                {/* Flags */}
                {report.flags.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Flags</h4>
                    <div className="space-y-2">
                      {report.flags.map((flag, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 rounded-md bg-yellow-50 border border-yellow-200 px-3 py-2"
                        >
                          <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-yellow-800">{flag}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {report.recommendations.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Recommendations</h4>
                    <ul className="space-y-1.5">
                      {report.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <FileText className="h-4 w-4 text-keza-navy-500 mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Overall Risk Score */}
            <Card className="bg-white shadow-sm border-0">
              <CardContent className="flex flex-col items-center justify-center p-6">
                <p className="text-sm font-medium text-gray-500 mb-4">AI Risk Score</p>
                <div
                  className={`flex h-28 w-28 items-center justify-center rounded-full border-4 ${riskLevelColor(report.riskLevel)}`}
                >
                  <span className="text-4xl font-bold">{report.overallScore}</span>
                </div>
                <Badge
                  className={`mt-4 text-sm px-4 py-1 ${riskLevelColor(report.riskLevel)}`}
                >
                  {report.riskLevel} RISK
                </Badge>

                {/* Category scores */}
                <div className="w-full mt-6 space-y-3">
                  {report.categories.map((cat) => (
                    <div key={cat.name}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600">{cat.name}</span>
                        <span className="font-semibold text-gray-700">
                          {cat.score}/{cat.maxScore}
                        </span>
                      </div>
                      <Progress value={(cat.score / cat.maxScore) * 100} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action buttons */}
          {actionDone && (
            <div className={`rounded-lg p-3 text-sm font-medium ${
              actionDone === "approved" ? "bg-emerald-50 text-emerald-700" :
              actionDone === "live" ? "bg-green-50 text-green-700" :
              "bg-red-50 text-red-700"
            }`}>
              Campaign has been {actionDone}.{" "}
              <button className="underline ml-1" onClick={() => router.push("/admin/campaigns")}>
                Back to campaigns
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {campaign?.status === "IN_REVIEW" && (
              <>
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => approveMutation.mutate()}
                  disabled={approveMutation.isPending || !!actionDone}
                >
                  {approveMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ThumbsUp className="h-4 w-4 mr-2" />}
                  Approve Campaign
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => rejectMutation.mutate()}
                  disabled={rejectMutation.isPending || !!actionDone}
                >
                  {rejectMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ThumbsDown className="h-4 w-4 mr-2" />}
                  Reject Campaign
                </Button>
              </>
            )}
            {campaign?.status === "APPROVED" && (
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => goLiveMutation.mutate()}
                disabled={goLiveMutation.isPending || actionDone === "live"}
              >
                {goLiveMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <PlayCircle className="h-4 w-4 mr-2" />}
                Go Live
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Regenerate Report
            </Button>
          </div>

          {/* Tabbed Categories */}
          <Card className="bg-white shadow-sm border-0">
            <CardContent className="p-0">
              <Tabs defaultValue={report.categories[0]?.name} className="w-full">
                <div className="border-b px-4 pt-4">
                  <TabsList className="w-full justify-start bg-transparent h-auto p-0 gap-0">
                    {report.categories.map((cat) => (
                      <TabsTrigger
                        key={cat.name}
                        value={cat.name}
                        className="rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 text-sm font-medium data-[state=active]:border-keza-navy-800 data-[state=active]:text-keza-navy-800 data-[state=active]:shadow-none"
                      >
                        {cat.name}
                        <Badge variant="secondary" className="ml-2 text-xs">
                          {cat.score}%
                        </Badge>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>

                {report.categories.map((cat) => (
                  <TabsContent key={cat.name} value={cat.name} className="p-4 mt-0">
                    <div className="space-y-3">
                      {cat.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 rounded-lg border p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex-shrink-0 mt-0.5">{statusIcon(item.status)}</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {item.description}
                            </p>
                            {item.details && (
                              <p className="text-xs text-gray-500 mt-1">{item.details}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 flex-shrink-0">
                            <Badge
                              variant={
                                item.status === "PASS"
                                  ? "success"
                                  : item.status === "FAIL"
                                    ? "destructive"
                                    : item.status === "WARNING"
                                      ? "warning"
                                      : "secondary"
                              }
                            >
                              {item.status}
                            </Badge>
                            <span className="text-xs text-gray-400">
                              Confidence: {Math.round(item.aiConfidence * 100)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
