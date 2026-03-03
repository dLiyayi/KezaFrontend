"use client";
import { useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  Eye,
  DollarSign,
  ArrowUpRight,
  Target,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMyCampaigns } from "@/lib/hooks/useCampaigns";
import { campaignsApi } from "@/lib/api/campaigns";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";

// Mock analytics data
const fundingData = [
  { date: "Week 1", amount: 250000 },
  { date: "Week 2", amount: 620000 },
  { date: "Week 3", amount: 1050000 },
  { date: "Week 4", amount: 1800000 },
  { date: "Week 5", amount: 2400000 },
  { date: "Week 6", amount: 3200000 },
  { date: "Week 7", amount: 3900000 },
  { date: "Week 8", amount: 4500000 },
];

const dailyData = [
  { day: "Mon", amount: 180000 },
  { day: "Tue", amount: 250000 },
  { day: "Wed", amount: 120000 },
  { day: "Thu", amount: 340000 },
  { day: "Fri", amount: 290000 },
  { day: "Sat", amount: 80000 },
  { day: "Sun", amount: 60000 },
];

const demographics = [
  { label: "Nairobi", percentage: 45, color: "#2E7D32" },
  { label: "Mombasa", percentage: 18, color: "#4CAF50" },
  { label: "Kisumu", percentage: 12, color: "#81C784" },
  { label: "Nakuru", percentage: 10, color: "#A5D6A7" },
  { label: "Other", percentage: 15, color: "#C8E6C9" },
];

const funnel = [
  { stage: "Page Views", count: 12500, percentage: 100 },
  { stage: "Detailed View", count: 4200, percentage: 33.6 },
  { stage: "Started Investment", count: 850, percentage: 6.8 },
  { stage: "Completed Investment", count: 320, percentage: 2.6 },
];

export default function AnalyticsPage() {
  const { data: campaigns, isLoading } = useMyCampaigns();
  const [selectedCampaign, setSelectedCampaign] = useState("all");

  // Fetch analytics for the selected campaign
  const { data: analyticsData } = useQuery({
    queryKey: ["campaign", "analytics", selectedCampaign],
    queryFn: () => campaignsApi.getAnalytics(selectedCampaign),
    enabled: selectedCampaign !== "all",
  });

  // Use real analytics data if available, fall back to mock
  const activeFundingData = (analyticsData?.fundingOverTime as typeof fundingData) ?? fundingData;
  const activeDailyData = (analyticsData?.dailyInvestments as typeof dailyData) ?? dailyData;
  const activeDemographics = (analyticsData?.demographics as typeof demographics) ?? demographics;
  const activeFunnel = (analyticsData?.conversionFunnel as typeof funnel) ?? funnel;

  const maxFunding = Math.max(...activeFundingData.map((d) => d.amount));
  const maxDaily = Math.max(...activeDailyData.map((d) => d.amount));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Track your campaign performance and investor engagement.
          </p>
        </div>
        <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Select campaign" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Campaigns</SelectItem>
            {campaigns?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Page Views
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12,500</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <ArrowUpRight className="h-3 w-3" />
              +18.2% this week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unique Visitors
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4,200</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <ArrowUpRight className="h-3 w-3" />
              +12.5% this week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Conversion Rate
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.6%</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <ArrowUpRight className="h-3 w-3" />
              +0.4% this week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Investment
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(90000)}</div>
            <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <ArrowUpRight className="h-3 w-3" />
              +8.3% this week
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Funding Over Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#2E7D32]" />
              Funding Over Time
            </CardTitle>
            <CardDescription>Cumulative funding raised per week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeFundingData.map((item) => (
                <div key={item.date} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-14 shrink-0">
                    {item.date}
                  </span>
                  <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2E7D32] rounded-full transition-all duration-500"
                      style={{ width: `${(item.amount / maxFunding) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium w-20 text-right">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Daily Investments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#2E7D32]" />
              Daily Investments
            </CardTitle>
            <CardDescription>Investment volume this week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between gap-2 h-48">
              {activeDailyData.map((item) => (
                <div key={item.day} className="flex flex-col items-center flex-1">
                  <span className="text-xs font-medium mb-1">
                    {formatCurrency(item.amount)}
                  </span>
                  <div className="w-full bg-gray-100 rounded-t-md relative" style={{ height: "160px" }}>
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-[#2E7D32]/80 rounded-t-md transition-all duration-500"
                      style={{ height: `${(item.amount / maxDaily) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground mt-2">{item.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Investor Demographics */}
        <Card>
          <CardHeader>
            <CardTitle>Investor Demographics</CardTitle>
            <CardDescription>Geographic distribution of investors</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeDemographics.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span>{item.label}</span>
                    <span className="font-medium">{item.percentage}%</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Conversion Funnel */}
        <Card>
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
            <CardDescription>From page view to completed investment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeFunnel.map((item, index) => (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2E7D32]/10 text-[#2E7D32] text-xs font-medium">
                        {index + 1}
                      </span>
                      <span>{item.stage}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{item.count.toLocaleString()}</span>
                      <Badge variant="secondary" className="text-xs">
                        {item.percentage}%
                      </Badge>
                    </div>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden ml-8">
                    <div
                      className="h-full bg-[#2E7D32] rounded-full transition-all duration-500"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-lg bg-[#2E7D32]/5 border border-[#2E7D32]/10">
              <p className="text-xs text-[#2E7D32]">
                Your conversion rate of 2.6% is above the platform average of 1.8%.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
