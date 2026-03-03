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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, ShieldCheck, Clock, CheckCircle2, XCircle } from "lucide-react";
import { useSubmitAccreditation, useAccreditations } from "@/lib/hooks/useInvestorOnboarding";

const accreditationTypes = [
  { value: "INCOME", label: "Income-Based", description: "Annual income over $200K (or $300K jointly)" },
  { value: "NET_WORTH", label: "Net Worth-Based", description: "Net worth exceeding $1M (excluding primary residence)" },
  { value: "PROFESSIONAL", label: "Professional Certification", description: "Series 7, 65, or 82 license holder" },
  { value: "ENTITY", label: "Qualified Entity", description: "Entity with assets exceeding $5M" },
];

const verificationMethods = [
  { value: "SELF_CERTIFICATION", label: "Self Certification" },
  { value: "THIRD_PARTY", label: "Third Party Verification" },
  { value: "FINANCIAL_STATEMENT", label: "Financial Statement" },
  { value: "TAX_RETURN", label: "Tax Return" },
];

const statusIcons: Record<string, React.ElementType> = {
  PENDING: Clock,
  APPROVED: CheckCircle2,
  REJECTED: XCircle,
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
};

function formatLabel(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AccreditationPage() {
  const router = useRouter();
  const submitAccreditation = useSubmitAccreditation();
  const { data: accreditations, isLoading } = useAccreditations();

  const [formData, setFormData] = useState({
    accreditationType: "",
    verificationMethod: "",
    finraCrdNumber: "",
    declaredIncome: "",
    declaredNetWorth: "",
  });

  const latestAccreditation = accreditations && accreditations.length > 0 ? accreditations[0] : null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitAccreditation.mutate(
      {
        accreditationType: formData.accreditationType,
        verificationMethod: formData.verificationMethod,
        finraCrdNumber: formData.finraCrdNumber || undefined,
        declaredIncome: formData.declaredIncome ? Number(formData.declaredIncome) : undefined,
        declaredNetWorth: formData.declaredNetWorth ? Number(formData.declaredNetWorth) : undefined,
      },
      {
        onSuccess: () => {
          router.push("/investor");
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-[#2E7D32]" />
      </div>
    );
  }

  if (latestAccreditation && latestAccreditation.status !== "REJECTED") {
    const StatusIcon = statusIcons[latestAccreditation.status] ?? Clock;
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Accreditation Status</h1>
          <p className="text-muted-foreground">Your investor accreditation details.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-6">
              <StatusIcon className="h-5 w-5" />
              <Badge className={statusColors[latestAccreditation.status] ?? ""}>
                {formatLabel(latestAccreditation.status)}
              </Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Accreditation Type</p>
                <p className="text-sm font-medium">{formatLabel(latestAccreditation.accreditationType)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Verification Method</p>
                <p className="text-sm font-medium">{formatLabel(latestAccreditation.verificationMethod)}</p>
              </div>
              {latestAccreditation.verifiedAt && (
                <div>
                  <p className="text-xs text-muted-foreground">Verified At</p>
                  <p className="text-sm font-medium">{new Date(latestAccreditation.verifiedAt).toLocaleDateString()}</p>
                </div>
              )}
              {latestAccreditation.expiresAt && (
                <div>
                  <p className="text-xs text-muted-foreground">Expires At</p>
                  <p className="text-sm font-medium">{new Date(latestAccreditation.expiresAt).toLocaleDateString()}</p>
                </div>
              )}
            </div>
            {latestAccreditation.rejectedReason && (
              <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
                Reason: {latestAccreditation.rejectedReason}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Investor Accreditation</h1>
        <p className="text-muted-foreground">
          Verify your accredited investor status to access all investment opportunities.
        </p>
      </div>

      {/* Accreditation Types Info */}
      <div className="grid gap-3 sm:grid-cols-2">
        {accreditationTypes.map((type) => (
          <Card
            key={type.value}
            className={`cursor-pointer transition-colors ${formData.accreditationType === type.value ? "border-[#2E7D32] bg-[#2E7D32]/5" : "hover:border-gray-300"}`}
            onClick={() => setFormData((p) => ({ ...p, accreditationType: type.value }))}
          >
            <CardContent className="py-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className={`h-5 w-5 mt-0.5 ${formData.accreditationType === type.value ? "text-[#2E7D32]" : "text-muted-foreground"}`} />
                <div>
                  <p className="text-sm font-medium">{type.label}</p>
                  <p className="text-xs text-muted-foreground">{type.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Verification Details</CardTitle>
          <CardDescription>
            Provide the information needed to verify your accreditation status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitAccreditation.isError && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {submitAccreditation.error instanceof Error
                  ? submitAccreditation.error.message
                  : "Failed to submit accreditation. Please try again."}
              </div>
            )}

            <div className="space-y-2">
              <Label>Verification Method</Label>
              <Select
                value={formData.verificationMethod}
                onValueChange={(v) => setFormData((p) => ({ ...p, verificationMethod: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="How would you like to verify?" />
                </SelectTrigger>
                <SelectContent>
                  {verificationMethods.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.accreditationType === "PROFESSIONAL" && (
              <div className="space-y-2">
                <Label>FINRA CRD Number</Label>
                <Input
                  placeholder="Enter your CRD number"
                  value={formData.finraCrdNumber}
                  onChange={(e) => setFormData((p) => ({ ...p, finraCrdNumber: e.target.value }))}
                />
              </div>
            )}

            {(formData.accreditationType === "INCOME" || formData.accreditationType === "NET_WORTH") && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Declared Annual Income ($)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 250000"
                    value={formData.declaredIncome}
                    onChange={(e) => setFormData((p) => ({ ...p, declaredIncome: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Declared Net Worth ($)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 1500000"
                    value={formData.declaredNetWorth}
                    onChange={(e) => setFormData((p) => ({ ...p, declaredNetWorth: e.target.value }))}
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-[#2E7D32] hover:bg-[#1B5E20]"
              disabled={
                submitAccreditation.isPending ||
                !formData.accreditationType ||
                !formData.verificationMethod ||
                (formData.accreditationType === "PROFESSIONAL" && !formData.finraCrdNumber) ||
                (formData.accreditationType === "INCOME" && !formData.declaredIncome) ||
                (formData.accreditationType === "NET_WORTH" && !formData.declaredNetWorth)
              }
            >
              {submitAccreditation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Accreditation
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
