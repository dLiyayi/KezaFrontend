"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ClipboardCheck,
  ShieldAlert,
  AlertOctagon,
  Eye,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { useAdminKycDocuments, useFraudAlerts } from "@/lib/hooks/useAdmin";
import { useReviewKycDocument } from "@/lib/hooks/useKyc";
import type { KycDocument, AiFraudAlert } from "@/lib/types";

const summaryCards = [
  {
    title: "Total KYC Pending",
    value: 24,
    icon: ClipboardCheck,
    color: "bg-yellow-50 text-yellow-700",
    iconColor: "text-yellow-600",
  },
  {
    title: "AML Alerts",
    value: 7,
    icon: ShieldAlert,
    color: "bg-red-50 text-red-700",
    iconColor: "text-red-600",
  },
  {
    title: "Suspicious Activities",
    value: 3,
    icon: AlertOctagon,
    color: "bg-orange-50 text-orange-700",
    iconColor: "text-orange-600",
  },
];

const kycSubmissions: KycDocument[] = [
  {
    id: "kyc-1",
    documentType: "NATIONAL_ID",
    fileName: "james_kamau_id.pdf",
    status: "PENDING",
    uploadedAt: "2025-02-20T10:30:00Z",
  },
  {
    id: "kyc-2",
    documentType: "PASSPORT",
    fileName: "amina_passport.pdf",
    status: "IN_REVIEW",
    uploadedAt: "2025-02-19T14:15:00Z",
  },
  {
    id: "kyc-3",
    documentType: "NATIONAL_ID",
    fileName: "david_mutua_id.pdf",
    status: "PENDING",
    uploadedAt: "2025-02-18T09:00:00Z",
  },
  {
    id: "kyc-4",
    documentType: "NATIONAL_ID",
    fileName: "grace_akinyi_id.pdf",
    status: "PENDING",
    uploadedAt: "2025-02-17T16:45:00Z",
  },
  {
    id: "kyc-5",
    documentType: "DRIVING_LICENSE",
    fileName: "peter_njoroge_license.pdf",
    status: "IN_REVIEW",
    uploadedAt: "2025-02-16T11:20:00Z",
  },
];

const amlTransactions: AiFraudAlert[] = [
  {
    id: "aml-1",
    type: "Large Transfer",
    severity: "HIGH",
    description: "Amount exceeds threshold for single transaction — $12,500 from unknown sender",
    status: "NEW",
    createdAt: "2025-02-20T08:00:00Z",
  },
  {
    id: "aml-2",
    type: "Rapid Successive Deposits",
    severity: "MEDIUM",
    description: "5 deposits within 30 minutes from different sources — $4,200 total",
    userId: "user-2",
    status: "INVESTIGATING",
    createdAt: "2025-02-19T15:30:00Z",
  },
  {
    id: "aml-3",
    type: "Structuring Pattern",
    severity: "HIGH",
    description: "Multiple transactions just below reporting threshold — $8,900",
    status: "NEW",
    createdAt: "2025-02-18T12:00:00Z",
  },
  {
    id: "aml-4",
    type: "Geographic Risk",
    severity: "LOW",
    description: "Transaction originated from high-risk jurisdiction — $2,100",
    status: "NEW",
    createdAt: "2025-02-17T09:45:00Z",
  },
];

const severityVariant: Record<string, "destructive" | "warning" | "info" | "secondary"> = {
  HIGH: "destructive",
  MEDIUM: "warning",
  LOW: "info",
};

const kycStatusVariant: Record<string, "warning" | "info"> = {
  PENDING: "warning",
  IN_REVIEW: "info",
};

export default function CompliancePage() {
  const { data: kycDocsData } = useAdminKycDocuments();
  const { data: fraudAlertsData } = useFraudAlerts();
  const reviewDocument = useReviewKycDocument();

  // Use real data if available, fall back to mock when empty or errored
  const kycDocs = kycDocsData?.content?.length ? kycDocsData.content : kycSubmissions;
  const fraudAlerts = fraudAlertsData?.length ? fraudAlertsData : amlTransactions;

  const pendingCount = kycDocs.filter((d) => d.status === "PENDING").length;
  const alertCount = fraudAlerts.length;

  const dynamicSummary = [
    { ...summaryCards[0], value: pendingCount },
    { ...summaryCards[1], value: alertCount },
    summaryCards[2],
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {dynamicSummary.map((card) => (
          <Card key={card.title} className="bg-white shadow-sm border-0">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`rounded-full p-3 ${card.color}`}>
                  <card.icon className={`h-6 w-6 ${card.iconColor}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="text-3xl font-bold text-keza-navy-800">{card.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent KYC Submissions */}
      <Card className="bg-white shadow-sm border-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-keza-navy-800 flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            Recent KYC Submissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>File Name</TableHead>
                  <TableHead>Document Type</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kycDocs.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">{submission.fileName}</TableCell>
                    <TableCell>{submission.documentType.replace(/_/g, " ")}</TableCell>
                    <TableCell className="text-gray-600">
                      {new Date(submission.uploadedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={kycStatusVariant[submission.status]}>
                        {submission.status.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" title="Review">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          title="Approve Document"
                          onClick={() => reviewDocument.mutate({ id: submission.id, approved: true })}
                          disabled={reviewDocument.isPending}
                        >
                          {reviewDocument.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          title="Reject Document"
                          onClick={() => reviewDocument.mutate({ id: submission.id, approved: false, reason: "Does not meet requirements" })}
                          disabled={reviewDocument.isPending}
                        >
                          {reviewDocument.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* AML Flagged Transactions */}
      <Card className="bg-white shadow-sm border-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-keza-navy-800 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5" />
            AML Flagged Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Flagged</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fraudAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell className="font-medium">{alert.type}</TableCell>
                    <TableCell className="text-gray-600 text-sm max-w-[300px] truncate">
                      {alert.description}
                    </TableCell>
                    <TableCell>
                      <Badge variant={severityVariant[alert.severity]}>{alert.severity}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{alert.status.replace(/_/g, " ")}</Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {new Date(alert.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end">
                        <Button variant="ghost" size="sm" title="Investigate">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
