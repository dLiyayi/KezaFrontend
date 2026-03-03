"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api/admin";
import { KpiCard } from "@/components/admin/KpiCard";
import { BarChartComponent } from "@/components/charts/BarChartComponent";
import { PieChartComponent } from "@/components/charts/PieChartComponent";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, TrendingUp, BarChart3, Calendar, Clock } from "lucide-react";

const fallbackStats = {
  totalRevenue: 20178,
  revenueChange: 4.5,
  averageInvestment: 896,
  avgInvestmentChange: -0.1,
  totalInvestments: 7563,
  investmentsChange: 1.8,
  totalUsers: 3240,
  usersChange: 2.3,
  monthlyInvestments: [
    { month: "Jan", amount: 4200 },
    { month: "Feb", amount: 3800 },
    { month: "Mar", amount: 5100 },
    { month: "Apr", amount: 4600 },
    { month: "May", amount: 5800 },
    { month: "Jun", amount: 6200 },
    { month: "Jul", amount: 5400 },
    { month: "Aug", amount: 6800 },
    { month: "Sep", amount: 7200 },
    { month: "Oct", amount: 6500 },
    { month: "Nov", amount: 7800 },
    { month: "Dec", amount: 8100 },
  ],
  investorsByCountry: [
    { country: "Kenya", percentage: 43 },
    { country: "Uganda", percentage: 25 },
    { country: "Tanzania", percentage: 18 },
    { country: "Rwanda", percentage: 10 },
    { country: "Others", percentage: 4 },
  ],
  sectorDistribution: [
    { sector: "Technology", percentage: 35, color: "#1B2A4A" },
    { sector: "Agriculture", percentage: 22, color: "#66BB6A" },
    { sector: "Healthcare", percentage: 18, color: "#3F51B5" },
    { sector: "Finance", percentage: 15, color: "#F9A825" },
    { sector: "Energy", percentage: 10, color: "#EF5350" },
  ],
};

const upcomingMeetings = [
  { title: "KYC Review Board", time: "10:00 AM", date: "Today" },
  { title: "Campaign Approval - Sokoni Tech", time: "2:00 PM", date: "Today" },
  { title: "Compliance Audit", time: "9:00 AM", date: "Tomorrow" },
  { title: "Investor Relations Sync", time: "3:30 PM", date: "Feb 25" },
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin", "dashboard-stats"],
    queryFn: adminApi.getDashboardStats,
    placeholderData: fallbackStats,
  });

  const data = stats ?? fallbackStats;

  if (isLoading && !stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(data.totalRevenue)}
          change={data.revenueChange}
          icon={DollarSign}
          prefix="$"
        />
        <KpiCard
          title="Avg. Investment"
          value={formatCurrency(data.averageInvestment)}
          change={data.avgInvestmentChange}
          icon={TrendingUp}
          prefix="$"
        />
        <KpiCard
          title="Total Investments"
          value={formatNumber(data.totalInvestments)}
          change={data.investmentsChange}
          icon={BarChart3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bar Chart - Monthly Investments */}
        <div className="lg:col-span-2">
          <BarChartComponent
            data={data.monthlyInvestments}
            dataKey="amount"
            xAxisKey="month"
            color="#1B2A4A"
            title="Monthly Investments"
            height={320}
          />
        </div>

        {/* Investor By Country */}
        <Card className="bg-white shadow-sm border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-keza-navy-800">
              Investors By Country
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.investorsByCountry.map((item) => (
                <div key={item.country} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-keza-navy-500" />
                    <span className="text-sm font-medium text-gray-700">
                      {item.country}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-keza-navy-600"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-gray-600 w-10 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sector Distribution Donut Chart */}
        <PieChartComponent
          data={data.sectorDistribution}
          dataKey="percentage"
          nameKey="sector"
          colors={data.sectorDistribution.map((s) => s.color)}
          title="Sector Distribution"
          height={300}
        />

        {/* Upcoming Meetings */}
        <Card className="bg-white shadow-sm border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-keza-navy-800 flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Meetings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingMeetings.map((meeting, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 rounded-lg border border-gray-100 p-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="rounded-full bg-keza-navy-50 p-2 mt-0.5">
                    <Clock className="h-4 w-4 text-keza-navy-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {meeting.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {meeting.date} at {meeting.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
