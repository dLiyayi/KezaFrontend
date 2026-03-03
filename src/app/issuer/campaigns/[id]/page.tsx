"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Edit,
  Send,
  Eye,
  Users,
  DollarSign,
  Calendar,
  TrendingUp,
  FileText,
  CheckCircle2,
  Clock,
  Radio,
  FileEdit,
  XCircle,
  AlertCircle,
  Banknote,
  Bell,
  Loader2,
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCampaign, useSubmitCampaign, useUpdateCampaign } from "@/lib/hooks/useCampaigns";
import { useDisbursements, useRequestDisbursement } from "@/lib/hooks/useDisbursements";
import { useInterestSummary } from "@/lib/hooks/useCampaignInterest";
import {
  formatCurrency,
  formatDate,
  getDaysRemaining,
  getFundingPercentage,
} from "@/lib/utils";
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

const timelineSteps: { status: CampaignStatus; label: string; icon: React.ElementType }[] = [
  { status: "DRAFT", label: "Draft", icon: FileEdit },
  { status: "SUBMITTED", label: "Submitted", icon: Send },
  { status: "IN_REVIEW", label: "In Review", icon: Clock },
  { status: "APPROVED", label: "Approved", icon: CheckCircle2 },
  { status: "LIVE", label: "Live", icon: Radio },
  { status: "FUNDED", label: "Funded", icon: CheckCircle2 },
];

function getTimelineIndex(status: CampaignStatus): number {
  if (status === "REJECTED") return -1;
  if (status === "CLOSED") return 6;
  return timelineSteps.findIndex((s) => s.status === status);
}

export default function CampaignManagementPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.id as string;
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: disbursements } = useDisbursements(campaignId);
  const { data: interestSummary } = useInterestSummary(campaignId);
  const requestDisbursement = useRequestDisbursement();
  const submitCampaign = useSubmitCampaign();
  const updateCampaign = useUpdateCampaign();
  const [disbursementAmount, setDisbursementAmount] = useState("");
  const [disbursementNotes, setDisbursementNotes] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-lg font-medium mb-2">Campaign not found</h2>
        <p className="text-sm text-muted-foreground mb-4">
          The campaign you are looking for does not exist or you do not have access.
        </p>
        <Link href="/issuer/campaigns">
          <Button variant="outline">Back to Campaigns</Button>
        </Link>
      </div>
    );
  }

  const percentage = getFundingPercentage(campaign.raisedAmount, campaign.targetAmount);
  const daysLeft = getDaysRemaining(campaign.endDate);
  const currentStepIndex = getTimelineIndex(campaign.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{campaign.title}</h1>
              <Badge variant="secondary" className={statusColors[campaign.status]}>
                {campaign.status.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-muted-foreground">{campaign.companyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {campaign.status === "DRAFT" && (
            <>
              <Link href={`/issuer/new-campaign?edit=${campaign.id}`}>
                <Button variant="outline">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Draft
                </Button>
              </Link>
              <Button
                className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                disabled={submitCampaign.isPending}
                onClick={() => {
                  setActionError(null);
                  submitCampaign.mutate(campaignId, {
                    onError: (err) => {
                      setActionError(err instanceof Error ? err.message : "Failed to submit campaign.");
                    },
                  });
                }}
              >
                {submitCampaign.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Submit for Review
              </Button>
            </>
          )}
          {campaign.status === "APPROVED" && (
            <Button
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              disabled={updateCampaign.isPending}
              onClick={() => {
                setActionError(null);
                updateCampaign.mutate(
                  { id: campaignId, data: { status: "LIVE" as CampaignStatus } },
                  {
                    onError: (err) => {
                      setActionError(err instanceof Error ? err.message : "Failed to launch campaign.");
                    },
                  }
                );
              }}
            >
              {updateCampaign.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Radio className="mr-2 h-4 w-4" />
              )}
              Go Live
            </Button>
          )}
          {campaign.status === "LIVE" && (
            <Link href={`/campaigns/${campaign.id}`}>
              <Button variant="outline">
                <Eye className="mr-2 h-4 w-4" />
                View Public Page
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Action Error */}
      {actionError && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {/* Status Timeline */}
      {campaign.status !== "REJECTED" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Campaign Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between overflow-x-auto pb-2">
              {timelineSteps.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                return (
                  <div key={step.status} className="flex flex-col items-center min-w-[80px]">
                    <div className="flex items-center w-full">
                      {index > 0 && (
                        <div
                          className={`h-0.5 flex-1 ${
                            index <= currentStepIndex ? "bg-[#2E7D32]" : "bg-gray-200"
                          }`}
                        />
                      )}
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                          isCurrent
                            ? "border-[#2E7D32] bg-[#2E7D32] text-white"
                            : isCompleted
                            ? "border-[#2E7D32] bg-[#2E7D32]/10 text-[#2E7D32]"
                            : "border-gray-200 bg-white text-gray-400"
                        }`}
                      >
                        <step.icon className="h-4 w-4" />
                      </div>
                      {index < timelineSteps.length - 1 && (
                        <div
                          className={`h-0.5 flex-1 ${
                            index < currentStepIndex ? "bg-[#2E7D32]" : "bg-gray-200"
                          }`}
                        />
                      )}
                    </div>
                    <span
                      className={`text-xs mt-2 ${
                        isCurrent ? "font-semibold text-[#2E7D32]" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rejected Banner */}
      {campaign.status === "REJECTED" && (
        <Card className="border-red-300 bg-red-50">
          <CardContent className="flex items-center gap-4 py-4">
            <XCircle className="h-5 w-5 text-red-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800">Campaign Rejected</p>
              <p className="text-sm text-red-700">
                Your campaign did not meet the required criteria. Please review the feedback and make necessary changes before resubmitting.
              </p>
            </div>
            <Link href={`/issuer/new-campaign?edit=${campaign.id}`}>
              <Button size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-100">
                Edit & Resubmit
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Amount Raised
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(campaign.raisedAmount)}</div>
            <Progress value={percentage} className="h-1.5 mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {percentage.toFixed(1)}% of {formatCurrency(campaign.targetAmount)} goal
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Investors
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaign.investorCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Total backers</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Days Remaining
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{daysLeft}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Ends {formatDate(campaign.endDate)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Valuation
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(campaign.valuation)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Share price: {formatCurrency(campaign.sharePrice)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Campaign Details */}
        <Card>
          <CardHeader>
            <CardTitle>Campaign Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Description</p>
              <p className="text-sm mt-1">{campaign.description || campaign.tagline}</p>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Industry</p>
                <p className="text-sm mt-1">{campaign.industry?.replace("_", " ") ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Campaign Type</p>
                <p className="text-sm mt-1">{campaign.offeringType?.replace("_", " ") ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Min Investment</p>
                <p className="text-sm mt-1">{formatCurrency(campaign.minInvestment)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Max Investment</p>
                <p className="text-sm mt-1">{formatCurrency(campaign.maxInvestment)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Shares</p>
                <p className="text-sm mt-1">{campaign.totalShares?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Start Date</p>
                <p className="text-sm mt-1">{formatDate(campaign.startDate)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Team Members */}
        <Card>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>Key team members for this campaign</CardDescription>
          </CardHeader>
          <CardContent>
            {campaign.teamMembers && campaign.teamMembers.length > 0 ? (
              <div className="space-y-4">
                {campaign.teamMembers.map((member) => (
                  <div key={member.id} className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2E7D32]/10 text-[#2E7D32] text-sm font-medium">
                      {member.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.title}</p>
                      {member.bio && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{member.bio}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No team members added yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Documents
          </CardTitle>
          <CardDescription>Uploaded campaign documents and their validation status</CardDescription>
        </CardHeader>
        <CardContent>
          {campaign.media && campaign.media.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead className="text-right">AI Validation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaign.media.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{doc.fileName}</TableCell>
                    <TableCell className="text-muted-foreground">{doc.mediaType}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(doc.uploadedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Uploaded
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No documents uploaded yet.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Interest Summary & Disbursements */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Interest Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Interest Summary
            </CardTitle>
            <CardDescription>Pre-launch interest registrations</CardDescription>
          </CardHeader>
          <CardContent>
            {interestSummary ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Registrations</p>
                  <p className="text-2xl font-bold">{interestSummary.totalRegistrations}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Intended Amount</p>
                  <p className="text-2xl font-bold">{formatCurrency(interestSummary.totalIntendedAmount)}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No interest registrations yet.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Request Disbursement */}
        {(campaign.status === "FUNDED" || campaign.status === "CLOSED") && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Banknote className="h-5 w-5" />
                Request Disbursement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                type="number"
                placeholder="Amount"
                value={disbursementAmount}
                onChange={(e) => setDisbursementAmount(e.target.value)}
              />
              <Input
                placeholder="Notes (optional)"
                value={disbursementNotes}
                onChange={(e) => setDisbursementNotes(e.target.value)}
              />
              {requestDisbursement.isError && (
                <p className="text-sm text-red-600">
                  {requestDisbursement.error instanceof Error
                    ? requestDisbursement.error.message
                    : "Failed to request disbursement."}
                </p>
              )}
              <Button
                className="w-full bg-[#2E7D32] hover:bg-[#1B5E20]"
                disabled={!disbursementAmount || Number(disbursementAmount) <= 0 || requestDisbursement.isPending}
                onClick={() => {
                  requestDisbursement.mutate(
                    { campaignId, data: { amount: Number(disbursementAmount), notes: disbursementNotes } },
                    { onSuccess: () => { setDisbursementAmount(""); setDisbursementNotes(""); } }
                  );
                }}
              >
                {requestDisbursement.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Banknote className="mr-2 h-4 w-4" />
                )}
                Request Disbursement
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Disbursement History */}
      {disbursements && disbursements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Disbursement History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Processed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {disbursements.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-mono text-sm">{d.referenceNumber}</TableCell>
                    <TableCell>{formatCurrency(d.amount)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{d.status}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(d.requestedAt)}</TableCell>
                    <TableCell className="text-muted-foreground">{d.processedAt ? formatDate(d.processedAt) : "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Campaign Updates */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Campaign Updates</CardTitle>
            <CardDescription>Updates shared with investors</CardDescription>
          </div>
          {campaign.status === "LIVE" && (
            <Link href={`/issuer/investors?campaignId=${campaign.id}`}>
              <Button variant="outline" size="sm">
                Post Update
              </Button>
            </Link>
          )}
        </CardHeader>
        <CardContent>
          {campaign.updates && campaign.updates.length > 0 ? (
            <div className="space-y-4">
              {campaign.updates.map((update) => (
                <div key={update.id} className="border-l-2 border-[#2E7D32] pl-4 py-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">{update.title}</h4>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(update.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{update.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No updates posted yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
