"use client";
import Link from "next/link";
import {
  FolderOpen,
  DollarSign,
  Users,
  Rocket,
  FileEdit,
  Clock,
  Radio,
  CheckCircle2,
  PlusCircle,
  ChevronRight,
  TrendingUp,
  ClipboardList,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useAuthStore } from "@/lib/stores/authStore";
import { useMyCampaigns } from "@/lib/hooks/useCampaigns";
import { useMyIssuerApplication } from "@/lib/hooks/useIssuerOnboarding";
import { formatCurrency, getFundingPercentage } from "@/lib/utils";
import { CampaignStatus } from "@/lib/types";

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

export default function IssuerDashboard() {
  const { user } = useAuthStore();
  const { data: campaigns, isLoading } = useMyCampaigns();
  const { data: application } = useMyIssuerApplication();

  const totalCampaigns = campaigns?.length ?? 0;
  const totalRaised = campaigns?.reduce((sum, c) => sum + (c.raisedAmount ?? 0), 0) ?? 0;
  const totalInvestors = campaigns?.reduce((sum, c) => sum + (c.investorCount ?? 0), 0) ?? 0;
  const activeCampaigns = campaigns?.filter((c) => c.status === "LIVE").length ?? 0;

  const draftCount = campaigns?.filter((c) => c.status === "DRAFT").length ?? 0;
  const inReviewCount = campaigns?.filter((c) => c.status === "IN_REVIEW" || c.status === "SUBMITTED").length ?? 0;
  const liveCount = campaigns?.filter((c) => c.status === "LIVE").length ?? 0;
  const fundedCount = campaigns?.filter((c) => c.status === "FUNDED").length ?? 0;

  const summaryCards = [
    { title: "Total Campaigns", value: totalCampaigns, icon: FolderOpen, isCurrency: false },
    { title: "Total Raised", value: totalRaised, icon: DollarSign, isCurrency: true },
    { title: "Total Investors", value: totalInvestors, icon: Users, isCurrency: false },
    { title: "Active Campaigns", value: activeCampaigns, icon: Rocket, isCurrency: false },
  ];

  const statusOverview = [
    { label: "Drafts", count: draftCount, icon: FileEdit, color: "text-gray-600", bg: "bg-gray-50" },
    { label: "In Review", count: inReviewCount, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Live", count: liveCount, icon: Radio, color: "text-green-600", bg: "bg-green-50" },
    { label: "Funded", count: fundedCount, icon: CheckCircle2, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  const recentCampaigns = campaigns?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {user?.firstName ?? "Issuer"}
          </h1>
          <p className="text-muted-foreground">
            Manage your campaigns and track your fundraising progress.
          </p>
        </div>
        <Link href="/issuer/new-campaign">
          <Button className="bg-[#2E7D32] hover:bg-[#1B5E20]">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Campaign
          </Button>
        </Link>
      </div>

      {/* Onboarding Banner */}
      {!application && (
        <Card className="border-[#2E7D32]/30 bg-[#2E7D32]/5">
          <CardContent className="flex items-center gap-4 py-4">
            <ClipboardList className="h-5 w-5 text-[#2E7D32] shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[#2E7D32]">
                Complete Your Issuer Onboarding
              </p>
              <p className="text-sm text-muted-foreground">
                Submit your company application to get approved and start creating campaigns.
              </p>
            </div>
            <Link href="/issuer/onboarding">
              <Button size="sm" className="bg-[#2E7D32] hover:bg-[#1B5E20] whitespace-nowrap">
                Start Application
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
      {application && application.status !== "ELIGIBLE" && application.status !== "WITHDRAWN" && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="flex items-center gap-4 py-4">
            <ClipboardList className="h-5 w-5 text-blue-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-800">
                Application Status: {application.status.replace(/_/g, " ")}
              </p>
              <p className="text-sm text-blue-700">
                {application.status === "SUBMITTED" && "Your application has been submitted and is awaiting review."}
                {application.status === "UNDER_REVIEW" && "Your application is currently being reviewed by our team."}
                {application.status === "REJECTED" && "Your application was not approved. Please check the details and reapply."}
              </p>
            </div>
            <Link href="/issuer/onboarding">
              <Button variant="outline" size="sm" className="whitespace-nowrap">
                View Details
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-28" />
              ) : (
                <div className="text-2xl font-bold">
                  {card.isCurrency ? formatCurrency(card.value) : card.value}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Status Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statusOverview.map((item) => (
          <Card key={item.label} className={item.bg}>
            <CardContent className="flex items-center gap-4 py-4">
              <div className={`rounded-full p-2 ${item.bg}`}>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <div>
                {isLoading ? (
                  <Skeleton className="h-6 w-8" />
                ) : (
                  <p className="text-2xl font-bold">{item.count}</p>
                )}
                <p className="text-sm text-muted-foreground">{item.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Campaigns */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Campaigns</CardTitle>
              <CardDescription>Your latest campaign activity</CardDescription>
            </div>
            <Link href="/issuer/campaigns">
              <Button variant="ghost" size="sm">
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentCampaigns.length > 0 ? (
              <div className="space-y-4">
                {recentCampaigns.map((campaign) => {
                  const percentage = getFundingPercentage(campaign.raisedAmount, campaign.targetAmount);
                  return (
                    <Link
                      key={campaign.id}
                      href={`/issuer/campaigns/${campaign.id}`}
                      className="block"
                    >
                      <div className="flex items-center gap-4 rounded-lg border p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-medium truncate">
                              {campaign.title}
                            </p>
                            <Badge
                              variant="secondary"
                              className={statusColors[campaign.status]}
                            >
                              {campaign.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{formatCurrency(campaign.raisedAmount)} raised</span>
                            <span>{campaign.investorCount} investors</span>
                          </div>
                          {campaign.status === "LIVE" && (
                            <div className="mt-2">
                              <Progress value={percentage} className="h-1.5" />
                              <p className="text-xs text-muted-foreground mt-1">
                                {percentage.toFixed(0)}% of {formatCurrency(campaign.targetAmount)}
                              </p>
                            </div>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FolderOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No campaigns yet.</p>
                <Link href="/issuer/new-campaign">
                  <Button variant="outline" size="sm" className="mt-3">
                    Create Your First Campaign
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions & Tips */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#2E7D32]" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Manage your fundraising efficiently
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/issuer/new-campaign" className="block">
              <Button variant="outline" className="w-full justify-start">
                <PlusCircle className="mr-2 h-4 w-4 text-[#2E7D32]" />
                Create New Campaign
              </Button>
            </Link>
            <Link href="/issuer/investors" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4 text-[#2E7D32]" />
                Post Investor Update
              </Button>
            </Link>
            <Link href="/issuer/analytics" className="block">
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="mr-2 h-4 w-4 text-[#2E7D32]" />
                View Analytics
              </Button>
            </Link>
            <Link href="/issuer/settings" className="block">
              <Button variant="outline" className="w-full justify-start">
                <FileEdit className="mr-2 h-4 w-4 text-[#2E7D32]" />
                Update Company Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
