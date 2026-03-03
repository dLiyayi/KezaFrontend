"use client";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Wallet,
  PieChart,
  Hash,
  AlertTriangle,
  Sparkles,
  ChevronRight,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuthStore } from "@/lib/stores/authStore";
import { usePortfolio, useMyInvestments } from "@/lib/hooks/useInvestments";
import { useOnboardingStatus } from "@/lib/hooks/useInvestorOnboarding";
import { formatCurrency, formatDate, formatPercentage } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { InvestmentStatus } from "@/lib/types";

const statusColors: Record<InvestmentStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-100 text-gray-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-purple-100 text-purple-800",
};

export default function InvestorDashboard() {
  const { user } = useAuthStore();
  const { data: portfolio, isLoading: portfolioLoading } = usePortfolio();
  const { data: investments, isLoading: investmentsLoading } =
    useMyInvestments(0, 5);
  const { data: onboardingStatus } = useOnboardingStatus();

  const kycApproved = user?.kycStatus === "APPROVED";

  const summaryCards = [
    {
      title: "Total Portfolio Value",
      value: portfolio?.totalValue ?? 0,
      change: portfolio?.returnPercentage ?? 0,
      icon: PieChart,
      isCurrency: true,
    },
    {
      title: "Total Invested",
      value: portfolio?.totalInvested ?? 0,
      change: 0,
      icon: Wallet,
      isCurrency: true,
    },
    {
      title: "Total Returns",
      value: portfolio?.totalReturns ?? 0,
      change: portfolio?.returnPercentage ?? 0,
      icon: TrendingUp,
      isCurrency: true,
    },
    {
      title: "Investments",
      value: portfolio?.investments?.length ?? 0,
      change: 0,
      icon: Hash,
      isCurrency: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {user?.firstName ?? "Investor"}
        </h1>
        <p className="text-muted-foreground">
          Here is an overview of your investment portfolio.
        </p>
      </div>

      {/* Onboarding Status Tracker */}
      {onboardingStatus && !onboardingStatus.readyToInvest && (
        <Card className="border-[#2E7D32]/30 bg-[#2E7D32]/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Onboarding Progress</CardTitle>
            <CardDescription>
              Complete these steps to start investing. Current step: {onboardingStatus.nextStep}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { label: "Email Verified", done: onboardingStatus.emailVerified },
                { label: "Profile Complete", done: onboardingStatus.profileComplete },
                { label: "Account Open", done: onboardingStatus.investmentAccountOpen },
                { label: "KYC Approved", done: onboardingStatus.kycApproved },
                { label: "Accredited", done: onboardingStatus.accredited },
              ].map((step) => (
                <Badge
                  key={step.label}
                  variant={step.done ? "default" : "secondary"}
                  className={step.done ? "bg-[#2E7D32]" : ""}
                >
                  {step.done ? "\u2713 " : ""}{step.label}
                </Badge>
              ))}
            </div>
            {!onboardingStatus.readyToInvest && (
              <div className="mt-3">
                <Link
                  href={
                    !onboardingStatus.investmentAccountOpen
                      ? "/investor/account"
                      : !onboardingStatus.kycApproved
                        ? "/investor/kyc"
                        : !onboardingStatus.accredited
                          ? "/investor/accreditation"
                          : "/investor/account"
                  }
                >
                  <Button size="sm" className="bg-[#2E7D32] hover:bg-[#1B5E20]">
                    Continue Onboarding
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* KYC Banner (fallback when onboarding status not available) */}
      {!onboardingStatus && !kycApproved && (
        <Card className="border-yellow-300 bg-yellow-50">
          <CardContent className="flex items-center gap-4 py-4">
            <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-800">
                KYC Verification Required
              </p>
              <p className="text-sm text-yellow-700">
                {user?.kycStatus === "PENDING" || user?.kycStatus === "IN_REVIEW"
                  ? "Your KYC application is being reviewed. You will be notified once it is approved."
                  : "Complete your KYC verification to start investing in campaigns."}
              </p>
            </div>
            {user?.kycStatus !== "PENDING" && user?.kycStatus !== "IN_REVIEW" && (
              <Link href="/investor/kyc">
                <Button
                  size="sm"
                  className="bg-[#2E7D32] hover:bg-[#1B5E20] whitespace-nowrap"
                >
                  Complete KYC
                </Button>
              </Link>
            )}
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
              {portfolioLoading ? (
                <Skeleton className="h-8 w-28" />
              ) : (
                <>
                  <div className="text-2xl font-bold">
                    {card.isCurrency
                      ? formatCurrency(card.value)
                      : card.value}
                  </div>
                  {card.change !== 0 && (
                    <p
                      className={cn(
                        "text-xs flex items-center gap-1 mt-1",
                        card.change >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      )}
                    >
                      {card.change >= 0 ? (
                        <ArrowUpRight className="h-3 w-3" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3" />
                      )}
                      {formatPercentage(Math.abs(card.change))} from last month
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Investments */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Investments</CardTitle>
              <CardDescription>
                Your latest investment activity
              </CardDescription>
            </div>
            <Link href="/investor/investments">
              <Button variant="ghost" size="sm">
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {investmentsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : investments?.content && investments.content.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                    <TableHead className="text-right hidden sm:table-cell">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {investments.content.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">
                        {inv.campaignName}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(inv.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant="secondary"
                          className={statusColors[inv.status]}
                        >
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right hidden sm:table-cell text-muted-foreground">
                        {formatDate(inv.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No investments yet.</p>
                <Link href="/campaigns">
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                  >
                    Browse Campaigns
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#2E7D32]" />
              AI Recommendations
            </CardTitle>
            <CardDescription>
              Personalized picks based on your profile
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Sparkles className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm">
                AI recommendations will appear here once you have an investment
                history.
              </p>
              <Link href="/campaigns">
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                >
                  Explore Marketplace
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
