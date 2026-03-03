"use client";
import { useState } from "react";
import Link from "next/link";
import {
  PlusCircle,
  FolderOpen,
  Users,
  ChevronRight,
  Search,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMyCampaigns } from "@/lib/hooks/useCampaigns";
import { formatCurrency, getDaysRemaining, getFundingPercentage } from "@/lib/utils";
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

const statusTabs = [
  { value: "ALL", label: "All" },
  { value: "DRAFT", label: "Drafts" },
  { value: "LIVE", label: "Live" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "FUNDED", label: "Funded" },
  { value: "CLOSED", label: "Closed" },
];

export default function MyCampaignsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const { data: campaigns, isLoading } = useMyCampaigns();

  const filteredCampaigns = campaigns?.filter((c) => {
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    const matchesSearch =
      !searchQuery ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.companyName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Campaigns</h1>
          <p className="text-muted-foreground">
            Manage and monitor all your fundraising campaigns.
          </p>
        </div>
        <Link href="/issuer/new-campaign">
          <Button className="bg-[#2E7D32] hover:bg-[#1B5E20]">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Campaign
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search campaigns..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList className="overflow-x-auto">
            {statusTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs sm:text-sm">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Campaigns Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-2 w-full" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCampaigns && filteredCampaigns.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCampaigns.map((campaign) => {
            const percentage = getFundingPercentage(campaign.raisedAmount, campaign.targetAmount);
            const daysLeft = getDaysRemaining(campaign.endDate);

            return (
              <Link
                key={campaign.id}
                href={`/issuer/campaigns/${campaign.id}`}
                className="block"
              >
                <Card className="hover:shadow-md transition-shadow h-full flex flex-col">
                  <CardContent className="p-6 flex-1 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{campaign.title}</h3>
                        <p className="text-sm text-muted-foreground truncate">
                          {campaign.companyName}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className={`shrink-0 ${statusColors[campaign.status]}`}
                      >
                        {campaign.status.replace("_", " ")}
                      </Badge>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="text-muted-foreground">Funding Progress</span>
                        <span className="font-medium">{percentage.toFixed(0)}%</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                      <div className="flex items-center justify-between text-xs text-muted-foreground mt-1.5">
                        <span>{formatCurrency(campaign.raisedAmount)} raised</span>
                        <span>Goal: {formatCurrency(campaign.targetAmount)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        <span>{campaign.investorCount} investors</span>
                      </div>
                      {campaign.status === "LIVE" && (
                        <span>{daysLeft} days left</span>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="px-6 py-3 border-t bg-gray-50/50">
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs text-muted-foreground">
                        {campaign.industry?.replace("_", " ") ?? "N/A"}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-16">
            <FolderOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-medium mb-1">No campaigns found</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {statusFilter !== "ALL"
                ? `You have no campaigns with status "${statusFilter.replace("_", " ")}".`
                : "Start by creating your first fundraising campaign."}
            </p>
            <Link href="/issuer/new-campaign">
              <Button className="bg-[#2E7D32] hover:bg-[#1B5E20]">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Campaign
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
