"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useInvestmentFlowStore } from "@/lib/stores/investmentFlowStore";
import { useCampaign } from "@/lib/hooks/useCampaigns";
import { useCreateInvestment } from "@/lib/hooks/useInvestments";
import { formatCurrency, formatPercentage, getFundingPercentage } from "@/lib/utils";
import { PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Smartphone,
  Building2,
  CreditCard,
  AlertTriangle,
  Loader2,
} from "lucide-react";

const STEPS = [
  "Review Campaign",
  "Enter Amount",
  "Payment Method",
  "Risk Acknowledgment",
  "Confirm",
  "Result",
];

const paymentMethods: {
  id: PaymentMethod;
  label: string;
  description: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: "MPESA",
    label: "M-Pesa",
    description: "Pay via Safaricom M-Pesa mobile money",
    icon: Smartphone,
  },
  {
    id: "KCB_BANK",
    label: "KCB Bank",
    description: "Direct bank transfer via KCB",
    icon: Building2,
  },
  {
    id: "CARD",
    label: "Debit/Credit Card",
    description: "Pay with Visa or Mastercard",
    icon: CreditCard,
  },
];

export default function InvestFlowPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.campaignId as string;

  const {
    step,
    amount,
    paymentMethod,
    riskAcknowledged,
    phoneNumber,
    setStep,
    nextStep,
    prevStep,
    setCampaignId,
    setAmount,
    setPaymentMethod,
    setRiskAcknowledged,
    setPhoneNumber,
    reset,
  } = useInvestmentFlowStore();

  const { data: campaign, isLoading: campaignLoading } = useCampaign(campaignId);
  const createInvestment = useCreateInvestment();

  useEffect(() => {
    setCampaignId(campaignId);
    return () => {
      // Do not reset on unmount to preserve state for back navigation
    };
  }, [campaignId, setCampaignId]);

  const handleConfirmInvestment = () => {
    if (!paymentMethod) return;
    createInvestment.mutate(
      {
        campaignId,
        amount,
        paymentMethod,
      },
      {
        onSettled: () => {
          nextStep(); // Move to result step
        },
      }
    );
  };

  const canProceed = (): boolean => {
    switch (step) {
      case 0:
        return !!campaign;
      case 1:
        return (
          amount >= (campaign?.minInvestment ?? 0) &&
          amount <= (campaign?.maxInvestment ?? Infinity)
        );
      case 2:
        return !!paymentMethod && (paymentMethod !== "MPESA" || phoneNumber.length >= 10);
      case 3:
        return riskAcknowledged;
      default:
        return true;
    }
  };

  if (campaignLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
        <h2 className="text-xl font-bold mb-2">Campaign Not Found</h2>
        <p className="text-muted-foreground mb-4">
          The campaign you are trying to invest in does not exist.
        </p>
        <Link href="/campaigns">
          <Button>Back to Marketplace</Button>
        </Link>
      </div>
    );
  }

  const shares = campaign.sharePrice > 0 ? Math.floor(amount / campaign.sharePrice) : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-1">
            <div
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                i === step
                  ? "bg-[#2E7D32] text-white"
                  : i < step
                  ? "bg-[#2E7D32]/10 text-[#2E7D32]"
                  : "bg-gray-100 text-gray-500"
              )}
            >
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] border border-current">
                {i < step ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  i + 1
                )}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "w-4 h-px",
                  i < step ? "bg-[#2E7D32]" : "bg-gray-200"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Review Campaign */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Review Campaign</CardTitle>
            <CardDescription>
              Review the campaign details before investing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4">
              {campaign.logoUrl && (
                <img
                  src={campaign.logoUrl}
                  alt={campaign.companyName}
                  className="h-16 w-16 rounded-lg object-cover"
                />
              )}
              <div>
                <h3 className="text-lg font-semibold">{campaign.companyName}</h3>
                <p className="text-sm text-muted-foreground">
                  {campaign.title}
                </p>
                <Badge variant="outline" className="mt-1">
                  {campaign.industry}
                </Badge>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Funding Goal</p>
                <p className="font-medium">
                  {formatCurrency(campaign.targetAmount)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Amount Raised</p>
                <p className="font-medium">
                  {formatCurrency(campaign.raisedAmount)} (
                  {formatPercentage(
                    getFundingPercentage(
                      campaign.raisedAmount,
                      campaign.targetAmount
                    )
                  )}
                  )
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Share Price</p>
                <p className="font-medium">
                  {formatCurrency(campaign.sharePrice)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Valuation</p>
                <p className="font-medium">
                  {formatCurrency(campaign.valuation)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Min. Investment</p>
                <p className="font-medium">
                  {formatCurrency(campaign.minInvestment)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Max. Investment</p>
                <p className="font-medium">
                  {formatCurrency(campaign.maxInvestment)}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {campaign.tagline}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Enter Amount */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Investment Amount</CardTitle>
            <CardDescription>
              Enter how much you would like to invest in{" "}
              {campaign.companyName}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (KES)</Label>
              <Input
                id="amount"
                type="number"
                placeholder={`Min ${formatCurrency(campaign.minInvestment)}`}
                value={amount || ""}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={campaign.minInvestment}
                max={campaign.maxInvestment}
              />
              <p className="text-xs text-muted-foreground">
                Min: {formatCurrency(campaign.minInvestment)} | Max:{" "}
                {formatCurrency(campaign.maxInvestment)}
              </p>
            </div>
            {amount > 0 && (
              <div className="rounded-lg bg-gray-50 p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shares</span>
                  <span className="font-medium">
                    {shares.toLocaleString()} shares @ {formatCurrency(campaign.sharePrice)}/share
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Ownership Stake
                  </span>
                  <span className="font-medium">
                    {formatPercentage(
                      campaign.totalShares > 0
                        ? (shares / campaign.totalShares) * 100
                        : 0
                    )}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Payment Method */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Select Payment Method</CardTitle>
            <CardDescription>
              Choose how you would like to pay for your investment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={cn(
                  "w-full flex items-center gap-4 rounded-lg border p-4 text-left transition-colors",
                  paymentMethod === method.id
                    ? "border-[#2E7D32] bg-[#2E7D32]/5"
                    : "border-gray-200 hover:border-gray-300"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg",
                    paymentMethod === method.id
                      ? "bg-[#2E7D32] text-white"
                      : "bg-gray-100 text-gray-600"
                  )}
                >
                  <method.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">{method.label}</p>
                  <p className="text-sm text-muted-foreground">
                    {method.description}
                  </p>
                </div>
              </button>
            ))}

            {paymentMethod === "MPESA" && (
              <div className="mt-4 space-y-2">
                <Label htmlFor="phone">M-Pesa Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+254 7XX XXX XXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  You will receive an STK push to confirm payment.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Risk Acknowledgment */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              Risk Acknowledgment
            </CardTitle>
            <CardDescription>
              Please read and acknowledge the investment risks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4 space-y-3 text-sm">
              <p className="font-medium text-yellow-800">
                Important: Equity crowdfunding involves significant risk.
              </p>
              <ul className="list-disc list-inside space-y-1 text-yellow-700">
                <li>
                  You may lose your entire investment. Startup investments are
                  speculative and illiquid.
                </li>
                <li>
                  There is no guarantee of returns. Past performance does not
                  indicate future results.
                </li>
                <li>
                  Your shares may be difficult or impossible to sell until
                  an exit event occurs.
                </li>
                <li>
                  Dilution may occur if the company raises additional
                  capital in the future.
                </li>
                <li>
                  Only invest money you can afford to lose entirely.
                </li>
              </ul>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox
                id="risk"
                checked={riskAcknowledged}
                onCheckedChange={(checked) =>
                  setRiskAcknowledged(checked === true)
                }
              />
              <Label htmlFor="risk" className="text-sm leading-relaxed">
                I understand and acknowledge that equity crowdfunding involves
                significant risk, including the potential loss of my entire
                investment. I have read the campaign materials and I am making
                this investment decision based on my own judgment.
              </Label>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Confirm */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Confirm Your Investment</CardTitle>
            <CardDescription>
              Review your investment details before confirming.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-gray-50 p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Campaign</span>
                <span className="font-medium">{campaign.companyName}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">{formatCurrency(amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shares</span>
                <span className="font-medium">{shares.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment</span>
                <span className="font-medium">
                  {paymentMethod === "MPESA"
                    ? `M-Pesa (${phoneNumber})`
                    : paymentMethod === "KCB_BANK"
                    ? "KCB Bank"
                    : "Card"}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Total</span>
                <span className="text-lg text-[#2E7D32]">
                  {formatCurrency(amount)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 5: Result */}
      {step === 5 && (
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            {createInvestment.isPending ? (
              <>
                <Loader2 className="h-12 w-12 mx-auto animate-spin text-[#2E7D32]" />
                <h2 className="text-xl font-bold">Processing...</h2>
                <p className="text-muted-foreground">
                  Your investment is being processed. Please wait.
                </p>
              </>
            ) : createInvestment.isSuccess ? (
              <>
                <CheckCircle2 className="h-16 w-16 mx-auto text-[#2E7D32]" />
                <h2 className="text-xl font-bold text-[#2E7D32]">
                  Investment Successful!
                </h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Your investment of {formatCurrency(amount)} in{" "}
                  {campaign.companyName} has been submitted. You will receive a
                  confirmation once payment is processed.
                </p>
                <div className="flex items-center justify-center gap-3 mt-4">
                  <Link href="/investor/investments">
                    <Button variant="outline">View My Investments</Button>
                  </Link>
                  <Link href="/investor">
                    <Button className="bg-[#2E7D32] hover:bg-[#1B5E20]">
                      Go to Dashboard
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <XCircle className="h-16 w-16 mx-auto text-red-500" />
                <h2 className="text-xl font-bold text-red-600">
                  Investment Failed
                </h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  {createInvestment.error?.message ??
                    "Something went wrong while processing your investment. Please try again."}
                </p>
                <div className="flex items-center justify-center gap-3 mt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      reset();
                      setCampaignId(campaignId);
                    }}
                  >
                    Try Again
                  </Button>
                  <Link href="/investor">
                    <Button>Go to Dashboard</Button>
                  </Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      {step < 5 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={step === 0 ? () => router.back() : prevStep}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          {step === 4 ? (
            <Button
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              onClick={handleConfirmInvestment}
              disabled={createInvestment.isPending}
            >
              {createInvestment.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Confirm Investment
            </Button>
          ) : (
            <Button
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              onClick={nextStep}
              disabled={!canProceed()}
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
