"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMyIssuerApplication, useIssuerApply, useWithdrawIssuerApplication } from "@/lib/hooks/useIssuerOnboarding";
import { IssuerApplicationRequest, IssuerApplicationStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Loader2, CheckCircle2, Clock, XCircle, AlertTriangle, Send, Sparkles, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const statusConfig: Record<IssuerApplicationStatus, { label: string; color: string; icon: React.ElementType }> = {
  SUBMITTED: { label: "Submitted", color: "bg-blue-100 text-blue-800", icon: Send },
  UNDER_REVIEW: { label: "Under Review", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  ELIGIBLE: { label: "Eligible", color: "bg-green-100 text-green-800", icon: CheckCircle2 },
  REJECTED: { label: "Rejected", color: "bg-red-100 text-red-800", icon: XCircle },
  WITHDRAWN: { label: "Withdrawn", color: "bg-gray-100 text-gray-800", icon: AlertTriangle },
};

export default function IssuerOnboardingPage() {
  const { data: application, isLoading, error } = useMyIssuerApplication();
  const applyMutation = useIssuerApply();
  const withdrawMutation = useWithdrawIssuerApplication();

  const [form, setForm] = useState<IssuerApplicationRequest>({
    companyName: "",
    companyRegistrationNumber: "",
    companyWebsite: "",
    industry: "",
    businessStage: "",
    fundingGoal: 0,
    regulationType: "",
    pitchSummary: "",
  });

  const handleSubmit = () => {
    applyMutation.mutate(form);
  };

  const updateField = (field: keyof IssuerApplicationRequest, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // If application exists, show status
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (application && !error && application.status !== "WITHDRAWN") {
    const config = statusConfig[application.status];
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Issuer Onboarding</h1>
          <p className="text-muted-foreground">Your application status and progress</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Application Status</CardTitle>
              <Badge className={config.color}>
                <config.icon className="mr-1 h-3 w-3" />
                {config.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Company</p>
                <p className="font-medium">{application.companyName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Registration Number</p>
                <p className="font-medium">{application.companyRegistrationNumber}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Industry</p>
                <p className="font-medium">{application.industry}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Business Stage</p>
                <p className="font-medium">{application.businessStage}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Funding Goal</p>
                <p className="font-medium">KES {application.fundingGoal.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Submitted</p>
                <p className="font-medium">{formatDate(application.createdAt)}</p>
              </div>
            </div>

            {application.reviewNotes && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Review Notes</p>
                  <p className="text-sm mt-1">{application.reviewNotes}</p>
                </div>
              </>
            )}

            {application.rejectedReason && (
              <>
                <Separator />
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm font-medium text-red-800">Rejection Reason</p>
                  <p className="text-sm text-red-700 mt-1">{application.rejectedReason}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Application Strength Indicator */}
        {(() => {
          let strength = 0;
          if (application.companyName) strength += 15;
          if (application.companyRegistrationNumber) strength += 15;
          if (application.companyWebsite) strength += 15;
          if (application.industry) strength += 10;
          if (application.businessStage) strength += 10;
          if (application.fundingGoal > 0) strength += 10;
          if (application.regulationType) strength += 10;
          if (application.pitchSummary && application.pitchSummary.length >= 100) strength += 15;
          else if (application.pitchSummary) strength += 5;

          const strengthLabel = strength >= 80 ? "Strong" : strength >= 50 ? "Moderate" : "Needs Improvement";
          const strengthColor = strength >= 80 ? "text-green-700" : strength >= 50 ? "text-yellow-700" : "text-red-700";

          return (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Application Strength
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className={`font-medium ${strengthColor}`}>{strengthLabel}</span>
                  <span className="text-muted-foreground">{strength}%</span>
                </div>
                <Progress value={strength} className="h-2" />
                <div className="space-y-2 text-xs">
                  {!application.companyWebsite && (
                    <p className="flex items-start gap-1 text-yellow-700">
                      <Sparkles className="h-3 w-3 mt-0.5 shrink-0" />
                      Adding a company website increases credibility with reviewers.
                    </p>
                  )}
                  {(!application.pitchSummary || application.pitchSummary.length < 100) && (
                    <p className="flex items-start gap-1 text-yellow-700">
                      <Sparkles className="h-3 w-3 mt-0.5 shrink-0" />
                      Expand your pitch summary to at least 200 words for a stronger application.
                    </p>
                  )}
                  {strength >= 80 && (
                    <p className="flex items-start gap-1 text-green-700">
                      <CheckCircle2 className="h-3 w-3 mt-0.5 shrink-0" />
                      Your application looks comprehensive. Keep up the good work!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })()}

        {/* Progress Tracker with AI Guidance */}
        {application.onboardingSteps && application.onboardingSteps.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Onboarding Progress</CardTitle>
                <span className="text-sm text-muted-foreground">
                  {application.onboardingSteps.filter(s => s.status === "COMPLETED").length}/{application.onboardingSteps.length} completed
                </span>
              </div>
              <Progress
                value={(application.onboardingSteps.filter(s => s.status === "COMPLETED").length / application.onboardingSteps.length) * 100}
                className="mt-2 h-2"
              />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {application.onboardingSteps.map((step) => {
                  const isPending = step.status === "PENDING";
                  const isInProgress = step.status === "IN_PROGRESS";

                  return (
                    <div key={step.id} className="flex items-start gap-3">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        step.status === "COMPLETED" ? "bg-[#2E7D32] text-white" :
                        isInProgress ? "bg-blue-100 text-blue-600" :
                        "bg-gray-100 text-gray-400"
                      }`}>
                        {step.status === "COMPLETED" ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : isInProgress ? (
                          <Clock className="h-4 w-4" />
                        ) : (
                          <Clock className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{step.stepName}</p>
                          <Badge variant="secondary" className={`text-xs ${
                            step.status === "COMPLETED" ? "bg-green-100 text-green-800" :
                            isInProgress ? "bg-blue-100 text-blue-800" :
                            ""
                          }`}>
                            {step.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">Phase {step.phase}</p>
                        {step.notes && (
                          <p className="text-xs text-muted-foreground mt-1">{step.notes}</p>
                        )}
                        {/* AI Guidance for incomplete steps */}
                        {(isPending || isInProgress) && (
                          <div className="mt-2 p-2 bg-blue-50 border border-blue-100 rounded text-xs text-blue-700">
                            <p className="flex items-start gap-1">
                              <Sparkles className="h-3 w-3 mt-0.5 shrink-0" />
                              {isPending
                                ? `This step is pending. Prepare the required documentation for "${step.stepName}" to move forward.`
                                : `This step is in progress. Complete any remaining requirements and ensure all documents are submitted.`
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Withdraw Button */}
        {(application.status === "SUBMITTED" || application.status === "UNDER_REVIEW") && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full" disabled={withdrawMutation.isPending}>
                {withdrawMutation.isPending ? "Withdrawing..." : "Withdraw Application"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Withdraw Application?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently withdraw your issuer application. You can submit a new one later.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => withdrawMutation.mutate()} className="bg-red-600 hover:bg-red-700">
                  Withdraw
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    );
  }

  // No application — show form
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Issuer Onboarding</h1>
        <p className="text-muted-foreground">Apply to become an issuer on Keza</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Application Form</CardTitle>
          <CardDescription>Fill in your company details to get started</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Company Name</label>
              <Input
                value={form.companyName}
                onChange={(e) => updateField("companyName", e.target.value)}
                placeholder="Acme Inc."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Registration Number</label>
              <Input
                value={form.companyRegistrationNumber}
                onChange={(e) => updateField("companyRegistrationNumber", e.target.value)}
                placeholder="CPR/2024/12345"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Company Website</label>
            <Input
              value={form.companyWebsite}
              onChange={(e) => updateField("companyWebsite", e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Industry</label>
              <Select value={form.industry} onValueChange={(v) => updateField("industry", v)}>
                <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                <SelectContent>
                  {["TECHNOLOGY", "AGRICULTURE", "HEALTHCARE", "FINANCE", "ENERGY", "REAL_ESTATE", "EDUCATION", "MANUFACTURING", "RETAIL", "OTHER"].map((i) => (
                    <SelectItem key={i} value={i}>{i.replace("_", " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Business Stage</label>
              <Select value={form.businessStage} onValueChange={(v) => updateField("businessStage", v)}>
                <SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger>
                <SelectContent>
                  {["PRE_REVENUE", "EARLY_STAGE", "GROWTH", "ESTABLISHED"].map((s) => (
                    <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Funding Goal (KES)</label>
              <Input
                type="number"
                value={form.fundingGoal || ""}
                onChange={(e) => updateField("fundingGoal", Number(e.target.value))}
                placeholder="1000000"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Regulation Type</label>
              <Select value={form.regulationType} onValueChange={(v) => updateField("regulationType", v)}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  {["REG_CF", "REG_A_PLUS"].map((r) => (
                    <SelectItem key={r} value={r}>{r.replace(/_/g, " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Pitch Summary</label>
            <Textarea
              value={form.pitchSummary}
              onChange={(e) => updateField("pitchSummary", e.target.value)}
              placeholder="Describe your business and why you're raising capital..."
              rows={4}
            />
          </div>

          {applyMutation.isError && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
              {applyMutation.error instanceof Error
                ? applyMutation.error.message
                : "Failed to submit application. Please try again."}
            </div>
          )}

          <Button
            className="w-full bg-[#2E7D32] hover:bg-[#1B5E20]"
            onClick={handleSubmit}
            disabled={
              applyMutation.isPending ||
              !form.companyName ||
              !form.companyRegistrationNumber ||
              !form.industry ||
              !form.businessStage ||
              !form.fundingGoal ||
              !form.regulationType ||
              !form.pitchSummary
            }
          >
            {applyMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Submit Application
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
