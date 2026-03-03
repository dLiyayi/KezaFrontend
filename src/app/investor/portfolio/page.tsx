"use client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { usePortfolio, useExportPortfolio } from "@/lib/hooks/useInvestments";
import {
  formatCurrency,
  formatDate,
  formatPercentage,
  cn,
} from "@/lib/utils";
import { InvestmentStatus, IndustryType } from "@/lib/types";
import { ArrowUpRight, ArrowDownRight, Download, Loader2, PieChart, TrendingUp } from "lucide-react";

const statusColors: Record<InvestmentStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-100 text-gray-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-purple-100 text-purple-800",
};

const sectorColors: Record<string, string> = {
  TECHNOLOGY: "#2563EB",
  AGRICULTURE: "#16A34A",
  HEALTHCARE: "#DC2626",
  FINANCE: "#9333EA",
  ENERGY: "#F59E0B",
  REAL_ESTATE: "#0891B2",
  EDUCATION: "#EC4899",
  MANUFACTURING: "#6B7280",
  RETAIL: "#EA580C",
  OTHER: "#A3A3A3",
};

export default function PortfolioPage() {
  const { data: portfolio, isLoading } = usePortfolio();
  const exportPortfolio = useExportPortfolio();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Portfolio</h1>
          <p className="text-muted-foreground">
            Track your investment performance over time.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Portfolio</h1>
          <p className="text-muted-foreground">
            Track your investment performance over time.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            exportPortfolio.mutate(undefined, {
              onSuccess: (blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "portfolio-export.csv";
                a.click();
                URL.revokeObjectURL(url);
              },
            })
          }
          disabled={exportPortfolio.isPending}
        >
          {exportPortfolio.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Download className="h-4 w-4 mr-2" />
          )}
          Export CSV
        </Button>
      </div>

      {/* Summary Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(portfolio?.totalValue ?? 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Invested
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(portfolio?.totalInvested ?? 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Overall Return
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                "text-2xl font-bold flex items-center gap-1",
                (portfolio?.returnPercentage ?? 0) >= 0
                  ? "text-green-600"
                  : "text-red-600"
              )}
            >
              {(portfolio?.returnPercentage ?? 0) >= 0 ? (
                <ArrowUpRight className="h-5 w-5" />
              ) : (
                <ArrowDownRight className="h-5 w-5" />
              )}
              {formatPercentage(Math.abs(portfolio?.returnPercentage ?? 0))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Performance Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Portfolio Performance
            </CardTitle>
            <CardDescription>Monthly portfolio value over time</CardDescription>
          </CardHeader>
          <CardContent>
            {portfolio?.monthlyPerformance &&
            portfolio.monthlyPerformance.length > 0 ? (
              <div className="h-64 flex flex-col justify-end">
                <div className="flex items-end gap-1 h-48">
                  {portfolio.monthlyPerformance?.map((mp, i) => {
                    const maxVal = Math.max(
                      ...(portfolio.monthlyPerformance?.map((m) => m.value) ?? [0])
                    );
                    const height =
                      maxVal > 0 ? (mp.value / maxVal) * 100 : 0;
                    return (
                      <div
                        key={i}
                        className="flex-1 flex flex-col items-center gap-1"
                      >
                        <span className="text-[10px] text-muted-foreground">
                          {formatCurrency(mp.value)}
                        </span>
                        <div
                          className="w-full rounded-t bg-[#2E7D32]/80 min-h-[4px] transition-all"
                          style={{ height: `${Math.max(height, 2)}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-1 mt-2">
                  {portfolio.monthlyPerformance?.map((mp, i) => (
                    <div
                      key={i}
                      className="flex-1 text-center text-[10px] text-muted-foreground truncate"
                    >
                      {mp.month}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">
                    Performance data will appear after your first investment.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sector Allocation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Sector Allocation
            </CardTitle>
            <CardDescription>
              How your investments are distributed
            </CardDescription>
          </CardHeader>
          <CardContent>
            {portfolio?.sectorDistribution &&
            Object.keys(portfolio.sectorDistribution).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(portfolio.sectorDistribution).map(([sector, percentage]) => (
                  <div key={sector} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium capitalize">
                        {sector.toLowerCase().replace("_", " ")}
                      </span>
                      <span className="text-muted-foreground">
                        {formatPercentage(percentage)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor:
                            sectorColors[sector] ?? "#A3A3A3",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <PieChart className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">
                    Allocation data will appear after your first investment.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Investments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Holdings</CardTitle>
          <CardDescription>
            Detailed view of all your investment positions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {portfolio?.investments && portfolio.investments.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead className="text-right">Invested</TableHead>
                    <TableHead className="text-right">Current Value</TableHead>
                    <TableHead className="text-right">Return</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                    <TableHead className="text-right hidden md:table-cell">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {portfolio.investments.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{inv.companyName}</p>
                          <p className="text-xs text-muted-foreground">
                            {inv.campaignName}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize text-xs">
                          {inv.industry.toLowerCase().replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(inv.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(inv.currentValue)}
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 text-sm",
                            inv.returnPercentage >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          )}
                        >
                          {inv.returnPercentage >= 0 ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          {formatPercentage(Math.abs(inv.returnPercentage))}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant="secondary"
                          className={statusColors[inv.status]}
                        >
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right hidden md:table-cell text-muted-foreground">
                        {formatDate(inv.investmentDate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <PieChart className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Your portfolio is empty.</p>
              <p className="text-xs mt-1">
                Start investing to see your holdings here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
