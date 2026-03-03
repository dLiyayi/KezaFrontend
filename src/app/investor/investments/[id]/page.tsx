"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { investmentsApi } from "@/lib/api/investments";
import { useInvestmentCertificate, useSubscriptionAgreement, useSignAgreement } from "@/lib/hooks/useInvestments";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageLoader } from "@/components/shared/LoadingSpinner";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ArrowLeft, Calendar, CreditCard, Hash, Award, FileSignature, Loader2 } from "lucide-react";
import Link from "next/link";

export default function InvestmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [signing, setSigning] = useState(false);

  const { data: investment, isLoading } = useQuery({
    queryKey: ["investment", id],
    queryFn: () => investmentsApi.getById(id),
    enabled: !!id,
  });

  const cancelMutation = useMutation({
    mutationFn: () => investmentsApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investment", id] });
      queryClient.invalidateQueries({ queryKey: ["investments"] });
    },
  });

  const { data: certificate } = useInvestmentCertificate(
    investment?.status === "COMPLETED" ? id : ""
  );

  const { data: agreement } = useSubscriptionAgreement(id);
  const signAgreement = useSignAgreement();

  const handleSignAgreement = async () => {
    setSigning(true);
    try {
      await signAgreement.mutateAsync({
        investmentId: id,
        data: {
          riskAcknowledged: true,
          agreementVersion: agreement?.agreementVersion ?? "1.0",
        },
      });
    } finally {
      setSigning(false);
    }
  };

  if (isLoading) return <PageLoader />;
  if (!investment) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-bold">Investment not found</h2>
        <Button asChild className="mt-4"><Link href="/investor/investments">Back to Investments</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Investment Details</h1>
          <p className="text-muted-foreground">{investment.campaignName}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Summary</CardTitle>
            <StatusBadge status={investment.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Amount Invested</p>
              <p className="text-xl font-bold text-keza-green-800">{formatCurrency(investment.amount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Shares Acquired</p>
              <p className="text-xl font-bold">{investment.shares.toLocaleString()}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Reference:</span>
              <span className="font-medium">{investment.paymentReference || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Payment Method:</span>
              <Badge variant="outline">{investment.paymentMethod.replace("_", " ")}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Date:</span>
              <span>{formatDate(investment.createdAt)}</span>
            </div>
            {investment.sharePrice && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Share Price:</span>
                <span>{formatCurrency(investment.sharePrice)}</span>
              </div>
            )}
          </div>

          {investment.cancellable && (
            <>
              <Separator />
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  You can cancel this investment before {investment.coolingOffExpiresAt ? formatDate(investment.coolingOffExpiresAt) : "the 48-hour window expires"}.
                </p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="mt-2" disabled={cancelMutation.isPending}>
                      {cancelMutation.isPending ? "Cancelling..." : "Cancel Investment"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel Investment?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will cancel your {formatCurrency(investment.amount)} investment in {investment.campaignName}. Your funds will be refunded.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Investment</AlertDialogCancel>
                      <AlertDialogAction onClick={() => cancelMutation.mutate()} className="bg-red-600 hover:bg-red-700">
                        Yes, Cancel
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Certificate Section */}
      {investment.status === "COMPLETED" && certificate && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5 text-[#2E7D32]" />
              Investment Certificate
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Certificate Number</p>
                <p className="font-medium">{certificate.certificateNumber}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Issued</p>
                <p className="font-medium">{formatDate(certificate.issuedAt)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Shares</p>
                <p className="font-medium">{certificate.shares.toLocaleString()} @ {formatCurrency(certificate.sharePrice)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Investment Amount</p>
                <p className="font-medium">{formatCurrency(certificate.investmentAmount)}</p>
              </div>
            </div>
            <Button variant="outline" className="w-full">
              <Award className="mr-2 h-4 w-4" />
              Download Certificate
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Subscription Agreement Section */}
      {agreement && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileSignature className="h-5 w-5 text-[#2E7D32]" />
              Subscription Agreement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Version</p>
                <p className="font-medium">{agreement.agreementVersion}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge variant={agreement.signedAt ? "default" : "secondary"}>
                  {agreement.signedAt ? "Signed" : "Pending Signature"}
                </Badge>
              </div>
              {agreement.signedAt && (
                <div>
                  <p className="text-muted-foreground">Signed At</p>
                  <p className="font-medium">{formatDate(agreement.signedAt)}</p>
                </div>
              )}
              {agreement.countersigned && agreement.countersignedAt && (
                <div>
                  <p className="text-muted-foreground">Countersigned</p>
                  <p className="font-medium">{formatDate(agreement.countersignedAt)}</p>
                </div>
              )}
            </div>
            {!agreement.signedAt && (
              <Button
                className="w-full bg-[#2E7D32] hover:bg-[#1B5E20]"
                onClick={handleSignAgreement}
                disabled={signing}
              >
                {signing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileSignature className="mr-2 h-4 w-4" />
                )}
                Sign Agreement
              </Button>
            )}
            {agreement.documentUrl && (
              <Button variant="outline" className="w-full" asChild>
                <a href={agreement.documentUrl} target="_blank" rel="noopener noreferrer">
                  View Agreement Document
                </a>
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <Button asChild variant="outline" className="w-full">
        <Link href={`/campaigns/${investment.campaignId}`}>View Campaign</Link>
      </Button>
    </div>
  );
}
