"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useInvestmentAccounts, useReviewInvestmentAccount, useReviewAccreditation } from "@/lib/hooks/useInvestorOnboarding";
import { useAiInvestorReview } from "@/lib/hooks/useAiOnboardingReview";
import { investorOnboardingApi } from "@/lib/api/investorOnboarding";
import { InvestmentAccountResponse, AccreditationResponse, AiOnboardingReviewResponse } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { CheckCircle, XCircle, Loader2, CreditCard, Shield, Brain, AlertTriangle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const accountStatusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-green-100 text-green-800",
  ACTIVE: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  SUSPENDED: "bg-gray-100 text-gray-800",
};

export default function AdminInvestorAccountsPage() {
  const [reviewAccountTarget, setReviewAccountTarget] = useState<{ account: InvestmentAccountResponse; action: "approve" | "reject" } | null>(null);
  const [reviewAccreditationTarget, setReviewAccreditationTarget] = useState<{ accreditation: AccreditationResponse; action: "approve" | "reject" } | null>(null);
  const [notes, setNotes] = useState("");
  const [aiResult, setAiResult] = useState<AiOnboardingReviewResponse | null>(null);

  const { data: accounts, isLoading: accountsLoading } = useInvestmentAccounts();
  const { data: pendingAccreditations, isLoading: accreditationsLoading } = useQuery({
    queryKey: ["investor-onboarding", "admin", "accreditation", "pending"],
    queryFn: () => investorOnboardingApi.getPendingAccreditations(),
  });

  const reviewAccount = useReviewInvestmentAccount();
  const reviewAccreditation = useReviewAccreditation();
  const aiInvestorReview = useAiInvestorReview();

  const handleAccountReview = () => {
    if (!reviewAccountTarget) return;
    const approved = reviewAccountTarget.action === "approve";
    reviewAccount.mutate(
      { id: reviewAccountTarget.account.id, approved, notes },
      { onSuccess: () => { setReviewAccountTarget(null); setNotes(""); setAiResult(null); } }
    );
  };

  const handleAccreditationReview = () => {
    if (!reviewAccreditationTarget) return;
    const approved = reviewAccreditationTarget.action === "approve";
    reviewAccreditation.mutate(
      { id: reviewAccreditationTarget.accreditation.id, approved, notes },
      { onSuccess: () => { setReviewAccreditationTarget(null); setNotes(""); } }
    );
  };

  const handleAiReview = (accountId: string) => {
    aiInvestorReview.mutate(accountId, {
      onSuccess: (data) => setAiResult(data),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Investor Accounts</h1>
        <p className="text-muted-foreground">Review investment accounts and accreditations</p>
      </div>

      <Tabs defaultValue="accounts">
        <TabsList>
          <TabsTrigger value="accounts">Investment Accounts</TabsTrigger>
          <TabsTrigger value="accreditations">Pending Accreditations</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Investment Accounts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {accountsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : !accounts?.length ? (
                <p className="text-sm text-muted-foreground text-center py-8">No accounts found.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Account Type</TableHead>
                      <TableHead>Citizenship</TableHead>
                      <TableHead>Employment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {accounts.map((acc) => (
                      <TableRow key={acc.id}>
                        <TableCell className="font-mono text-xs">{acc.userId.slice(0, 8)}...</TableCell>
                        <TableCell>{acc.accountType}</TableCell>
                        <TableCell>{acc.citizenship || "—"}</TableCell>
                        <TableCell>{acc.employmentStatus || "—"}</TableCell>
                        <TableCell>
                          <Badge className={accountStatusColors[acc.status] || "bg-gray-100 text-gray-700"}>
                            {acc.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{acc.riskTolerance}</TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(acc.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            {acc.status === "PENDING" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-green-600"
                                  onClick={() => setReviewAccountTarget({ account: acc, action: "approve" })}
                                  title="Approve"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-500"
                                  onClick={() => setReviewAccountTarget({ account: acc, action: "reject" })}
                                  title="Reject"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accreditations" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Pending Accreditations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {accreditationsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : !pendingAccreditations?.length ? (
                <p className="text-sm text-muted-foreground text-center py-8">No pending accreditations.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Income</TableHead>
                      <TableHead>Net Worth</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingAccreditations.map((acc) => (
                      <TableRow key={acc.id}>
                        <TableCell className="font-mono text-xs">{acc.userId.slice(0, 8)}...</TableCell>
                        <TableCell>{acc.accreditationType}</TableCell>
                        <TableCell>{acc.verificationMethod}</TableCell>
                        <TableCell>{acc.verifiedIncome ? `KES ${acc.verifiedIncome.toLocaleString()}` : "—"}</TableCell>
                        <TableCell>{acc.verifiedNetWorth ? `KES ${acc.verifiedNetWorth.toLocaleString()}` : "—"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{acc.status}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(acc.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-600"
                              onClick={() => setReviewAccreditationTarget({ accreditation: acc, action: "approve" })}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500"
                              onClick={() => setReviewAccreditationTarget({ accreditation: acc, action: "reject" })}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Account Review Dialog — Enriched */}
      <Dialog open={!!reviewAccountTarget} onOpenChange={() => { setReviewAccountTarget(null); setAiResult(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{reviewAccountTarget?.action === "approve" ? "Approve" : "Reject"} Investment Account</DialogTitle>
            <DialogDescription>
              Review full account details before making a decision.
            </DialogDescription>
          </DialogHeader>
          {reviewAccountTarget && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Account Type</p>
                  <p className="font-medium">{reviewAccountTarget.account.accountType}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Citizenship</p>
                  <p className="font-medium">{reviewAccountTarget.account.citizenship || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Marital Status</p>
                  <p className="font-medium">{reviewAccountTarget.account.maritalStatus || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Employment Status</p>
                  <p className="font-medium">{reviewAccountTarget.account.employmentStatus || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Annual Income</p>
                  <p className="font-medium">{reviewAccountTarget.account.annualIncome || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Net Worth</p>
                  <p className="font-medium">{reviewAccountTarget.account.netWorth || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Investment Experience</p>
                  <p className="font-medium">{reviewAccountTarget.account.investmentExperience || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Risk Tolerance</p>
                  <p className="font-medium">{reviewAccountTarget.account.riskTolerance}</p>
                </div>
              </div>

              <Separator />

              {/* AI Review Section */}
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-purple-600 border-purple-300 hover:bg-purple-50"
                  onClick={() => handleAiReview(reviewAccountTarget.account.id)}
                  disabled={aiInvestorReview.isPending}
                >
                  {aiInvestorReview.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Brain className="mr-2 h-4 w-4" />
                  )}
                  {aiInvestorReview.isPending ? "Analyzing..." : "Ask AI to Review"}
                </Button>

                {aiResult && (
                  <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge className={
                        aiResult.recommendation === "APPROVE" ? "bg-green-100 text-green-800" :
                        aiResult.recommendation === "REJECT" ? "bg-red-100 text-red-800" :
                        "bg-yellow-100 text-yellow-800"
                      }>
                        AI: {aiResult.recommendation}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{Math.round(aiResult.confidence * 100)}% confidence</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{aiResult.summary}</p>
                    {aiResult.redFlags.length > 0 && (
                      <div className="text-red-600 text-xs space-y-1">
                        {aiResult.redFlags.map((flag, i) => (
                          <p key={i} className="flex items-start gap-1">
                            <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" /> {flag}
                          </p>
                        ))}
                      </div>
                    )}
                    {aiResult.adminSuggestions.length > 0 && (
                      <ul className="text-xs text-muted-foreground list-disc list-inside">
                        {aiResult.adminSuggestions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <Textarea
                placeholder="Review notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setReviewAccountTarget(null); setAiResult(null); }}>Cancel</Button>
            <Button
              variant={reviewAccountTarget?.action === "reject" ? "destructive" : "default"}
              className={reviewAccountTarget?.action === "approve" ? "bg-[#2E7D32] hover:bg-[#1B5E20]" : ""}
              onClick={handleAccountReview}
              disabled={reviewAccount.isPending}
            >
              {reviewAccount.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {reviewAccountTarget?.action === "approve" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Accreditation Review Dialog — Enriched */}
      <Dialog open={!!reviewAccreditationTarget} onOpenChange={() => setReviewAccreditationTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{reviewAccreditationTarget?.action === "approve" ? "Approve" : "Reject"} Accreditation</DialogTitle>
            <DialogDescription>
              Review accreditation details before making a decision.
            </DialogDescription>
          </DialogHeader>
          {reviewAccreditationTarget && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Accreditation Type</p>
                  <p className="font-medium">{reviewAccreditationTarget.accreditation.accreditationType}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Verification Method</p>
                  <p className="font-medium">{reviewAccreditationTarget.accreditation.verificationMethod}</p>
                </div>
                {reviewAccreditationTarget.accreditation.verifiedIncome != null && (
                  <div>
                    <p className="text-muted-foreground">Verified Income</p>
                    <p className="font-medium">KES {reviewAccreditationTarget.accreditation.verifiedIncome.toLocaleString()}</p>
                  </div>
                )}
                {reviewAccreditationTarget.accreditation.verifiedNetWorth != null && (
                  <div>
                    <p className="text-muted-foreground">Verified Net Worth</p>
                    <p className="font-medium">KES {reviewAccreditationTarget.accreditation.verifiedNetWorth.toLocaleString()}</p>
                  </div>
                )}
                {reviewAccreditationTarget.accreditation.finraCrdNumber && (
                  <div>
                    <p className="text-muted-foreground">FINRA CRD Number</p>
                    <p className="font-medium">{reviewAccreditationTarget.accreditation.finraCrdNumber}</p>
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground">Submitted</p>
                  <p className="font-medium">{formatDate(reviewAccreditationTarget.accreditation.createdAt)}</p>
                </div>
              </div>

              <Separator />

              <Textarea
                placeholder="Review notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReviewAccreditationTarget(null)}>Cancel</Button>
            <Button
              variant={reviewAccreditationTarget?.action === "reject" ? "destructive" : "default"}
              className={reviewAccreditationTarget?.action === "approve" ? "bg-[#2E7D32] hover:bg-[#1B5E20]" : ""}
              onClick={handleAccreditationReview}
              disabled={reviewAccreditation.isPending}
            >
              {reviewAccreditation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {reviewAccreditationTarget?.action === "approve" ? "Approve" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
