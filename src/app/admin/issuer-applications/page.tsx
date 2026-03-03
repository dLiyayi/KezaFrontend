"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { useIssuerApplications, useReviewIssuerApplication, useAssignIssuerManager } from "@/lib/hooks/useIssuerOnboarding";
import { IssuerApplicationResponse, IssuerApplicationStatus } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { CheckCircle, XCircle, UserPlus, Loader2, FileText, Eye } from "lucide-react";
import Link from "next/link";

const statusColors: Record<IssuerApplicationStatus, string> = {
  SUBMITTED: "bg-blue-100 text-blue-800",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-800",
  ELIGIBLE: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  WITHDRAWN: "bg-gray-100 text-gray-800",
};

export default function AdminIssuerApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [reviewTarget, setReviewTarget] = useState<IssuerApplicationResponse | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [assignTarget, setAssignTarget] = useState<IssuerApplicationResponse | null>(null);
  const [managerId, setManagerId] = useState("");

  const { data: applications, isLoading } = useIssuerApplications(
    statusFilter === "ALL" ? undefined : statusFilter
  );
  const reviewMutation = useReviewIssuerApplication();
  const assignMutation = useAssignIssuerManager();

  const handleReview = (approved: boolean) => {
    if (!reviewTarget) return;
    reviewMutation.mutate(
      { id: reviewTarget.id, approved, notes: reviewNotes },
      { onSuccess: () => { setReviewTarget(null); setReviewNotes(""); } }
    );
  };

  const handleAssign = () => {
    if (!assignTarget || !managerId) return;
    assignMutation.mutate(
      { id: assignTarget.id, managerId },
      { onSuccess: () => { setAssignTarget(null); setManagerId(""); } }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Issuer Applications</h1>
          <p className="text-muted-foreground">Review and manage issuer onboarding applications</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="SUBMITTED">Submitted</SelectItem>
            <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
            <SelectItem value="ELIGIBLE">Eligible</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
            <SelectItem value="WITHDRAWN">Withdrawn</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !applications?.content?.length ? (
            <p className="text-sm text-muted-foreground text-center py-8">No applications found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Funding Goal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.content.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <div>
                        <Link href={`/admin/issuer-applications/${app.id}`} className="font-medium text-blue-600 hover:underline">
                          {app.companyName}
                        </Link>
                        <p className="text-xs text-muted-foreground">{app.companyRegistrationNumber}</p>
                      </div>
                    </TableCell>
                    <TableCell>{app.industry.replace("_", " ")}</TableCell>
                    <TableCell>{app.businessStage.replace("_", " ")}</TableCell>
                    <TableCell>KES {app.fundingGoal?.toLocaleString() ?? "N/A"}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[app.status]}>
                        {app.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(app.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/issuer-applications/${app.id}`}>
                          <Button variant="ghost" size="sm" title="View Details">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        {(app.status === "SUBMITTED" || app.status === "UNDER_REVIEW" || app.status === "ELIGIBLE") && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:text-green-700"
                              onClick={() => setReviewTarget(app)}
                              title="Review"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700"
                              onClick={() => setAssignTarget(app)}
                              title="Assign Manager"
                            >
                              <UserPlus className="h-4 w-4" />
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

      {/* Review Dialog */}
      <Dialog open={!!reviewTarget} onOpenChange={() => setReviewTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Application — {reviewTarget?.companyName}</DialogTitle>
            <DialogDescription>
              Approve or reject this issuer application.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="text-sm">
              <p><span className="text-muted-foreground">Industry:</span> {reviewTarget?.industry}</p>
              <p><span className="text-muted-foreground">Funding Goal:</span> KES {reviewTarget?.fundingGoal?.toLocaleString()}</p>
              <p className="mt-2"><span className="text-muted-foreground">Pitch:</span> {reviewTarget?.pitchSummary}</p>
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
      <Dialog open={!!assignTarget} onOpenChange={() => setAssignTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Account Manager — {assignTarget?.companyName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Manager ID"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
            />
          </div>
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
    </div>
  );
}
