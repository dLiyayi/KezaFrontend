"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useOpenInvestmentAccount, useInvestmentAccounts } from "@/lib/hooks/useInvestorOnboarding";

const accountTypes = ["INDIVIDUAL", "JOINT", "TRUST", "ENTITY"];
const maritalStatuses = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"];
const employmentStatuses = ["EMPLOYED", "SELF_EMPLOYED", "RETIRED", "UNEMPLOYED", "STUDENT"];
const incomeRanges = ["UNDER_50K", "50K_100K", "100K_250K", "250K_500K", "OVER_500K"];
const netWorthRanges = ["UNDER_100K", "100K_500K", "500K_1M", "1M_5M", "OVER_5M"];
const experienceLevels = ["NONE", "LIMITED", "MODERATE", "EXTENSIVE"];
const riskToleranceLevels = ["CONSERVATIVE", "MODERATE", "AGGRESSIVE", "VERY_AGGRESSIVE"];

function formatLabel(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function InvestorAccountPage() {
  const router = useRouter();
  const openAccount = useOpenInvestmentAccount();
  const { data: accounts, isLoading } = useInvestmentAccounts();

  const [formData, setFormData] = useState({
    accountType: "",
    citizenship: "",
    maritalStatus: "",
    employmentStatus: "",
    annualIncome: "",
    netWorth: "",
    investmentExperience: "",
    riskTolerance: "",
  });

  const existingAccount = accounts && accounts.length > 0 ? accounts[0] : null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    openAccount.mutate(formData, {
      onSuccess: () => {
        router.push("/investor");
      },
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-[#2E7D32]" />
      </div>
    );
  }

  if (existingAccount) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Investment Account</h1>
          <p className="text-muted-foreground">Your investment account details.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <p className="text-sm font-medium text-green-800">
                Account Status: {formatLabel(existingAccount.status)}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Account Type</p>
                <p className="text-sm font-medium">{formatLabel(existingAccount.accountType)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Citizenship</p>
                <p className="text-sm font-medium">{existingAccount.citizenship}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Employment Status</p>
                <p className="text-sm font-medium">{formatLabel(existingAccount.employmentStatus)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Risk Tolerance</p>
                <p className="text-sm font-medium">{formatLabel(existingAccount.riskTolerance)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Investment Experience</p>
                <p className="text-sm font-medium">{formatLabel(existingAccount.investmentExperience)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Opened At</p>
                <p className="text-sm font-medium">
                  {existingAccount.openedAt
                    ? new Date(existingAccount.openedAt).toLocaleDateString()
                    : "Pending"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Open Investment Account</h1>
        <p className="text-muted-foreground">
          Complete your investment account to start investing in campaigns.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>
            Please provide your financial profile to open your investment account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {openAccount.isError && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {openAccount.error instanceof Error
                  ? openAccount.error.message
                  : "Failed to open account. Please try again."}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Account Type</Label>
                <Select
                  value={formData.accountType}
                  onValueChange={(v) => setFormData((p) => ({ ...p, accountType: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select account type" />
                  </SelectTrigger>
                  <SelectContent>
                    {accountTypes.map((t) => (
                      <SelectItem key={t} value={t}>{formatLabel(t)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Citizenship</Label>
                <Input
                  placeholder="e.g. Kenyan"
                  value={formData.citizenship}
                  onChange={(e) => setFormData((p) => ({ ...p, citizenship: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Marital Status</Label>
                <Select
                  value={formData.maritalStatus}
                  onValueChange={(v) => setFormData((p) => ({ ...p, maritalStatus: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {maritalStatuses.map((s) => (
                      <SelectItem key={s} value={s}>{formatLabel(s)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Employment Status</Label>
                <Select
                  value={formData.employmentStatus}
                  onValueChange={(v) => setFormData((p) => ({ ...p, employmentStatus: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {employmentStatuses.map((s) => (
                      <SelectItem key={s} value={s}>{formatLabel(s)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Annual Income</Label>
                <Select
                  value={formData.annualIncome}
                  onValueChange={(v) => setFormData((p) => ({ ...p, annualIncome: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    {incomeRanges.map((r) => (
                      <SelectItem key={r} value={r}>{formatLabel(r)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Net Worth</Label>
                <Select
                  value={formData.netWorth}
                  onValueChange={(v) => setFormData((p) => ({ ...p, netWorth: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    {netWorthRanges.map((r) => (
                      <SelectItem key={r} value={r}>{formatLabel(r)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Investment Experience</Label>
                <Select
                  value={formData.investmentExperience}
                  onValueChange={(v) => setFormData((p) => ({ ...p, investmentExperience: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map((l) => (
                      <SelectItem key={l} value={l}>{formatLabel(l)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Risk Tolerance</Label>
                <Select
                  value={formData.riskTolerance}
                  onValueChange={(v) => setFormData((p) => ({ ...p, riskTolerance: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {riskToleranceLevels.map((l) => (
                      <SelectItem key={l} value={l}>{formatLabel(l)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#2E7D32] hover:bg-[#1B5E20]"
              disabled={
                openAccount.isPending ||
                !formData.accountType ||
                !formData.citizenship ||
                !formData.maritalStatus ||
                !formData.employmentStatus ||
                !formData.annualIncome ||
                !formData.netWorth ||
                !formData.investmentExperience ||
                !formData.riskTolerance
              }
            >
              {openAccount.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Open Investment Account
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
