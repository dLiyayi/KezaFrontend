"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useIssuerApplicationById, useReviewIssuerApplication, useAssignIssuerManager, useUpdateIssuerOnboardingStep } from "@/lib/hooks/useIssuerOnboarding";
import { useAiIssuerReview, useAiStepReview } from "@/lib/hooks/useAiOnboardingReview";
import { IssuerApplicationStatus, IssuerOnboardingStepResponse, AiOnboardingReviewResponse, AiStepReviewResponse } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  UserPlus,
  Loader2,
  Brain,
  Shield,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  Clock,
  Sparkles,
} from "lucide-react";

const statusColors: Record<IssuerApplicationStatus, string> = {
  SUBMITTED: "bg-blue-100 text-blue-800",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-800",
  ELIGIBLE: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  WITHDRAWN: "bg-gray-100 text-gray-800",
};

const stepStatusColors: Record<string, string> = {
  PENDING: "bg-gray-100 text-gray-700",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-green-100 text-green-800",
};

const recommendationColors: Record<string, string> = {
  APPROVE: "bg-green-100 text-green-800 border-green-300",
  REJECT: "bg-red-100 text-red-800 border-red-300",
  NEEDS_INFO: "bg-yellow-100 text-yellow-800 border-yellow-300",
};

const fieldStatusIcon = (status: string) => {
  if (status === "OK") return <CheckCircle className="h-4 w-4 text-green-600" />;
  if (status === "WARNING") return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
  return <XCircle className="h-4 w-4 text-red-600" />;
};

// Group steps by phase
function groupStepsByPhase(steps: IssuerOnboardingStepResponse[]) {
  const phaseMap: Record<string, IssuerOnboardingStepResponse[]> = {};
  for (const step of steps) {
    const phase = step.phase || "Other";
    if (!phaseMap[phase]) phaseMap[phase] = [];
    phaseMap[phase].push(step);
  }
  return Object.entries(phaseMap).sort(([a], [b]) => Number(a) - Number(b));
}

export default function IssuerApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: application, isLoading } = useIssuerApplicationById(id);
  const reviewMutation = useReviewIssuerApplication();
  const assignMutation = useAssignIssuerManager();
  const stepMutation = useUpdateIssuerOnboardingStep();
  const aiReview = useAiIssuerReview();
  const aiStepReview = useAiStepReview();

  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewNotes, setReviewNotes] = useState("");
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [managerId, setManagerId] = useState("");
  const [aiResult, setAiResult] = useState<AiOnboardingReviewResponse | null>(null);
  const [stepAiResults, setStepAiResults] = useState<Record<string, AiStepReviewResponse>>({});
  const [editingStep, setEditingStep] = useState<{ step: IssuerOnboardingStepResponse; newStatus: string; notes: string } | null>(null);

  const handleReview = (approved: boolean) => {
    reviewMutation.mutate(
      { id, approved, notes: reviewNotes },
      { onSuccess: () => { setShowReviewDialog(false); setReviewNotes(""); } }
    );
  };

  const handleAssign = () => {
    if (!managerId) return;
    assignMutation.mutate(
      { id, managerId },
      { onSuccess: () => { setShowAssignDialog(false); setManagerId(""); } }
    );
  };

  const handleAiReview = () => {
    aiReview.mutate(id, {
      onSuccess: (data) => setAiResult(data),
    });
  };

  const handleAiStepReview = (stepId: string) => {
    aiStepReview.mutate(
      { applicationId: id, stepId },
      { onSuccess: (data) => setStepAiResults((prev) => ({ ...prev, [stepId]: data })) }
    );
  };

  const handleStepUpdate = () => {
    if (!editingStep) return;
    stepMutation.mutate(
      { id, stepId: editingStep.step.id, status: editingStep.newStatus, notes: editingStep.notes },
      { onSuccess: () => setEditingStep(null) }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Application not found.</p>
        <Button variant="link" onClick={() => router.push("/admin/issuer-applications")}>
          Back to Applications
        </Button>
      </div>
    );
  }

  const steps = application.onboardingSteps || [];
  const completedSteps = steps.filter((s) => s.status === "COMPLETED").length;
  const progressPercent = steps.length > 0 ? (completedSteps / steps.length) * 100 : 0;
  const groupedSteps = groupStepsByPhase(steps);
  const canReview = application.status === "SUBMITTED" || application.status === "UNDER_REVIEW" || application.status === "ELIGIBLE";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.push("/admin/issuer-applications")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{application.companyName}</h1>
            <Badge className={statusColors[application.status]}>
              {application.status.replace("_", " ")}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            {application.companyRegistrationNumber} &middot; Applied {formatDate(application.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canReview && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAssignDialog(true)}
              >
                <UserPlus className="h-4 w-4 mr-1" /> Assign Manager
              </Button>
              <Button
                size="sm"
                className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                onClick={() => setShowReviewDialog(true)}
              >
                <CheckCircle className="h-4 w-4 mr-1" /> Review
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — Application Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Application Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Company Name</p>
                  <p className="font-medium">{application.companyName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Registration Number</p>
                  <p className="font-medium">{application.companyRegistrationNumber}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Website</p>
                  {application.companyWebsite ? (
                    <a href={application.companyWebsite} target="_blank" rel="noopener noreferrer"
                      className="font-medium text-blue-600 hover:underline inline-flex items-center gap-1">
                      {application.companyWebsite} <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <p className="text-muted-foreground italic">Not provided</p>
                  )}
                </div>
                <div>
                  <p className="text-muted-foreground">Industry</p>
                  <p className="font-medium">{application.industry?.replace(/_/g, " ")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Business Stage</p>
                  <p className="font-medium">{application.businessStage?.replace(/_/g, " ")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Funding Goal</p>
                  <p className="font-medium">KES {application.fundingGoal?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Regulation Type</p>
                  <p className="font-medium">{application.regulationType?.replace(/_/g, " ")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Account Manager</p>
                  <p className="font-medium">{application.accountManagerId || "Not assigned"}</p>
                </div>
              </div>
              {application.pitchSummary && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Pitch Summary</p>
                    <p className="text-sm">{application.pitchSummary}</p>
                  </div>
                </>
              )}
              {application.reviewNotes && (
                <>
                  <Separator className="my-4" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Review Notes</p>
                    <p className="text-sm">{application.reviewNotes}</p>
                  </div>
                </>
              )}
              {application.rejectedReason && (
                <>
                  <Separator className="my-4" />
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-red-800">Rejection Reason</p>
                    <p className="text-sm text-red-700 mt-1">{application.rejectedReason}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Onboarding Steps Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Onboarding Steps</CardTitle>
                <span className="text-sm text-muted-foreground">{completedSteps}/{steps.length} completed</span>
              </div>
              <Progress value={progressPercent} className="mt-2" />
            </CardHeader>
            <CardContent>
              {steps.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No onboarding steps found.</p>
              ) : (
                <Accordion type="multiple" className="w-full">
                  {groupedSteps.map(([phase, phaseSteps]) => (
                    <AccordionItem key={phase} value={`phase-${phase}`}>
                      <AccordionTrigger className="text-sm font-medium">
                        Phase {phase} ({phaseSteps.filter(s => s.status === "COMPLETED").length}/{phaseSteps.length} completed)
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-3">
                          {phaseSteps.map((step) => (
                            <div key={step.id} className="flex items-start gap-3 p-3 rounded-lg border">
                              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                step.status === "COMPLETED" ? "bg-green-100" :
                                step.status === "IN_PROGRESS" ? "bg-blue-100" : "bg-gray-100"
                              }`}>
                                {step.status === "COMPLETED" ? (
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                ) : step.status === "IN_PROGRESS" ? (
                                  <Clock className="h-4 w-4 text-blue-600" />
                                ) : (
                                  <Clock className="h-4 w-4 text-gray-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-medium">{step.stepName}</p>
                                  <Badge variant="secondary" className={`text-xs ${stepStatusColors[step.status] || ""}`}>
                                    {step.status}
                                  </Badge>
                                </div>
                                {step.notes && (
                                  <p className="text-xs text-muted-foreground mt-1">{step.notes}</p>
                                )}
                                {step.completedAt && (
                                  <p className="text-xs text-muted-foreground mt-1">Completed: {formatDate(step.completedAt)}</p>
                                )}
                                {/* AI step suggestion */}
                                {stepAiResults[step.id] && (
                                  <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded text-xs space-y-1">
                                    <p className="font-medium text-purple-800 flex items-center gap-1">
                                      <Sparkles className="h-3 w-3" /> AI Suggestion: {stepAiResults[step.id].recommendedStatus}
                                    </p>
                                    <p className="text-purple-700">{stepAiResults[step.id].adminGuidance}</p>
                                    {stepAiResults[step.id].completionRequirements.length > 0 && (
                                      <ul className="list-disc list-inside text-purple-700">
                                        {stepAiResults[step.id].completionRequirements.map((req, i) => (
                                          <li key={i}>{req}</li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-purple-600 hover:text-purple-700 h-8 w-8 p-0"
                                  onClick={() => handleAiStepReview(step.id)}
                                  disabled={aiStepReview.isPending}
                                  title="AI Suggest"
                                >
                                  {aiStepReview.isPending && aiStepReview.variables?.stepId === step.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Sparkles className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => setEditingStep({ step, newStatus: step.status, notes: step.notes || "" })}
                                  title="Change Status"
                                >
                                  <ChevronRight className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column — AI Review Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-600" />
                AI Review
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={handleAiReview}
                disabled={aiReview.isPending}
              >
                {aiReview.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Brain className="mr-2 h-4 w-4" />
                )}
                {aiReview.isPending ? "Analyzing..." : "Ask AI to Review"}
              </Button>

              {aiResult && (
                <div className="space-y-4">
                  {/* Recommendation Badge */}
                  <div className={`p-3 rounded-lg border ${recommendationColors[aiResult.recommendation]}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        <span className="font-bold text-lg">{aiResult.recommendation}</span>
                      </div>
                      <span className="text-sm font-medium">{Math.round(aiResult.confidence * 100)}% confidence</span>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="text-sm">
                    <p className="font-medium mb-1">Summary</p>
                    <p className="text-muted-foreground">{aiResult.summary}</p>
                  </div>

                  {/* Field Analysis */}
                  {aiResult.fieldAnalysis.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Field Analysis</p>
                      <div className="space-y-1">
                        {aiResult.fieldAnalysis.map((field, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            {fieldStatusIcon(field.status)}
                            <span className="font-medium capitalize">{field.field.replace(/([A-Z])/g, " $1").trim()}</span>
                            <span className="text-muted-foreground">— {field.reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Red Flags */}
                  {aiResult.redFlags.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2 text-red-700 flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" /> Red Flags
                      </p>
                      <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                        {aiResult.redFlags.map((flag, i) => (
                          <li key={i}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Issuer Suggestions */}
                  {aiResult.issuerSuggestions.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Suggestions for Issuer</p>
                      <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                        {aiResult.issuerSuggestions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Admin Suggestions */}
                  {aiResult.adminSuggestions.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Suggestions for Admin</p>
                      <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                        {aiResult.adminSuggestions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Apply AI Recommendation */}
                  {canReview && (
                    <div className="pt-2 border-t space-y-2">
                      <p className="text-xs text-muted-foreground">Admin decision always supersedes AI</p>
                      {aiResult.recommendation === "APPROVE" && (
                        <Button
                          size="sm"
                          className="w-full bg-green-600 hover:bg-green-700"
                          onClick={() => {
                            setReviewNotes(`AI recommended APPROVE (${Math.round(aiResult.confidence * 100)}% confidence)`);
                            setShowReviewDialog(true);
                          }}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" /> Apply: Approve
                        </Button>
                      )}
                      {aiResult.recommendation === "REJECT" && (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="w-full"
                          onClick={() => {
                            setReviewNotes(`AI recommended REJECT (${Math.round(aiResult.confidence * 100)}% confidence). Red flags: ${aiResult.redFlags.join("; ")}`);
                            setShowReviewDialog(true);
                          }}
                        >
                          <XCircle className="mr-2 h-4 w-4" /> Apply: Reject
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => setShowReviewDialog(true)}
                      >
                        Override — Review Manually
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Application — {application.companyName}</DialogTitle>
            <DialogDescription>Approve or reject this issuer application.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="text-sm">
              <p><span className="text-muted-foreground">Industry:</span> {application.industry}</p>
              <p><span className="text-muted-foreground">Funding Goal:</span> KES {application.fundingGoal?.toLocaleString()}</p>
            </div>
            <Textarea
              placeholder="Review notes..."
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="destructive"
              onClick={() => handleReview(false)}
              disabled={reviewMutation.isPending}
            >
              {reviewMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
              Reject
            </Button>
            <Button
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              onClick={() => handleReview(true)}
              disabled={reviewMutation.isPending}
            >
              {reviewMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Manager Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Account Manager</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Manager ID"
            value={managerId}
            onChange={(e) => setManagerId(e.target.value)}
          />
          <DialogFooter>
            <Button
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              onClick={handleAssign}
              disabled={assignMutation.isPending || !managerId}
            >
              {assignMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Step Status Update Dialog */}
      <Dialog open={!!editingStep} onOpenChange={() => setEditingStep(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Step — {editingStep?.step.stepName}</DialogTitle>
            <DialogDescription>Change the status of this onboarding step.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Status</label>
              <Select
                value={editingStep?.newStatus || ""}
                onValueChange={(v) => setEditingStep((prev) => prev ? { ...prev, newStatus: v } : null)}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Notes</label>
              <Textarea
                placeholder="Add notes..."
                value={editingStep?.notes || ""}
                onChange={(e) => setEditingStep((prev) => prev ? { ...prev, notes: e.target.value } : null)}
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingStep(null)}>Cancel</Button>
            <Button
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              onClick={handleStepUpdate}
              disabled={stepMutation.isPending}
            >
              {stepMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Step
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
