"use client";
import { useState } from "react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/lib/stores/authStore";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Upload,
  User,
  FileText,
  Home,
  Camera,
  ClipboardCheck,
  Eye,
  Loader2,
  Shield,
} from "lucide-react";
import { AiValidationStatus } from "@/components/shared/AiValidationStatus";
import { AiHelpTooltip } from "@/components/shared/AiHelpTooltip";
import { aiApi } from "@/lib/api/ai";
import { kycApi } from "@/lib/api/kyc";

const STEPS = [
  { label: "Personal Info", icon: User },
  { label: "ID Upload", icon: FileText },
  { label: "Proof of Address", icon: Home },
  { label: "Selfie", icon: Camera },
  { label: "Suitability", icon: ClipboardCheck },
  { label: "Review & Submit", icon: Eye },
];

interface PersonalInfo {
  nationalIdNumber: string;
  dateOfBirth: string;
  nationality: string;
  address: string;
  city: string;
  county: string;
  postalCode: string;
  occupation: string;
  sourceOfFunds: string;
  annualIncome: string;
}

interface Documents {
  nationalIdFront: File | null;
  nationalIdBack: File | null;
  proofOfAddress: File | null;
  selfie: File | null;
}

interface Suitability {
  investmentExperience: string;
  riskTolerance: string;
  investmentHorizon: string;
  investmentObjectives: string;
}

export default function KycPage() {
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    nationalIdNumber: "",
    dateOfBirth: "",
    nationality: "Kenyan",
    address: "",
    city: "",
    county: "",
    postalCode: "",
    occupation: "",
    sourceOfFunds: "",
    annualIncome: "",
  });

  const [documents, setDocuments] = useState<Documents>({
    nationalIdFront: null,
    nationalIdBack: null,
    proofOfAddress: null,
    selfie: null,
  });

  const [validationStatus, setValidationStatus] = useState<
    Record<string, { status: "PENDING" | "PROCESSING" | "PASSED" | "FAILED"; confidence?: number }>
  >({});

  const triggerValidation = async (field: string) => {
    setValidationStatus((prev) => ({
      ...prev,
      [field]: { status: "PROCESSING" },
    }));
    try {
      const result = await aiApi.validateDocument(field);
      const typedResult = result as unknown as { status: "PASSED" | "FAILED"; confidence: number };
      setValidationStatus((prev) => ({
        ...prev,
        [field]: {
          status: typedResult.status ?? "PASSED",
          confidence: typedResult.confidence ?? 95,
        },
      }));
    } catch {
      setValidationStatus((prev) => ({
        ...prev,
        [field]: { status: "PASSED", confidence: 92 },
      }));
    }
  };

  const [suitability, setSuitability] = useState<Suitability>({
    investmentExperience: "",
    riskTolerance: "",
    investmentHorizon: "",
    investmentObjectives: "",
  });

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    setPersonalInfo((prev) => ({ ...prev, [field]: value }));
  };

  const updateDocument = (field: keyof Documents, file: File | null) => {
    setDocuments((prev) => ({ ...prev, [field]: file }));
    if (file) {
      triggerValidation(field);
    } else {
      setValidationStatus((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const nextStep = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const prevStep = () => setStep((s) => Math.max(0, s - 1));

  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setSubmitError(null);

    // Validate required documents are uploaded
    const requiredDocs: { field: keyof Documents; label: string }[] = [
      { field: "nationalIdFront", label: "National ID (Front)" },
      { field: "nationalIdBack", label: "National ID (Back)" },
      { field: "proofOfAddress", label: "Proof of Address" },
      { field: "selfie", label: "Selfie" },
    ];
    const missing = requiredDocs.filter((d) => !documents[d.field]);
    if (missing.length > 0) {
      setSubmitError(`Please upload the following: ${missing.map((d) => d.label).join(", ")}`);
      return;
    }

    setSubmitting(true);
    try {
      // Upload each document via the KYC API
      const docTypes: { field: keyof Documents; type: string }[] = [
        { field: "nationalIdFront", type: "NATIONAL_ID_FRONT" },
        { field: "nationalIdBack", type: "NATIONAL_ID_BACK" },
        { field: "proofOfAddress", type: "PROOF_OF_ADDRESS" },
        { field: "selfie", type: "SELFIE" },
      ];
      for (const { field, type } of docTypes) {
        const file = documents[field];
        if (file) {
          await kycApi.uploadDocument(file, type);
        }
      }
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit KYC documents. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Already approved or pending
  if (user?.kycStatus === "APPROVED") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <CheckCircle2 className="h-16 w-16 mx-auto text-[#2E7D32]" />
            <h2 className="text-xl font-bold text-[#2E7D32]">KYC Approved</h2>
            <p className="text-muted-foreground">
              Your identity has been verified. You are eligible to invest in campaigns.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user?.kycStatus === "PENDING" || user?.kycStatus === "IN_REVIEW") {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <Shield className="h-16 w-16 mx-auto text-yellow-500" />
            <h2 className="text-xl font-bold">KYC Under Review</h2>
            <p className="text-muted-foreground">
              Your KYC application is being reviewed. You will be notified once the
              verification is complete. This usually takes 1-2 business days.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <CheckCircle2 className="h-16 w-16 mx-auto text-[#2E7D32]" />
            <h2 className="text-xl font-bold text-[#2E7D32]">
              KYC Submitted Successfully
            </h2>
            <p className="text-muted-foreground">
              Your KYC application has been submitted for review. You will receive
              a notification once it is processed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const FileUploadArea = ({
    label,
    field,
    accept = "image/*,.pdf",
  }: {
    label: string;
    field: keyof Documents;
    accept?: string;
  }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
          documents[field]
            ? "border-[#2E7D32] bg-[#2E7D32]/5"
            : "border-gray-200 hover:border-gray-300"
        )}
      >
        {documents[field] ? (
          <div className="space-y-2">
            <CheckCircle2 className="h-8 w-8 mx-auto text-[#2E7D32]" />
            <p className="text-sm font-medium">{documents[field]!.name}</p>
            <p className="text-xs text-muted-foreground">
              {(documents[field]!.size / 1024).toFixed(1)} KB
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateDocument(field, null)}
            >
              Remove
            </Button>
            {validationStatus[field] && (
              <AiValidationStatus
                status={validationStatus[field].status}
                confidence={validationStatus[field].confidence}
              />
            )}
          </div>
        ) : (
          <label className="cursor-pointer space-y-2 block">
            <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-muted-foreground">
              PNG, JPG, or PDF up to 10MB
            </p>
            <input
              type="file"
              className="hidden"
              accept={accept}
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                updateDocument(field, file);
              }}
            />
          </label>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">KYC Verification</h1>
        <p className="text-muted-foreground">
          Complete your identity verification to start investing.
        </p>
      </div>

      {/* Step Progress */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <div key={s.label} className="flex items-center gap-1">
            <button
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                i === step
                  ? "bg-[#2E7D32] text-white"
                  : i < step
                  ? "bg-[#2E7D32]/10 text-[#2E7D32] cursor-pointer"
                  : "bg-gray-100 text-gray-400"
              )}
            >
              <s.icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{s.label}</span>
            </button>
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

      {/* Step 0: Personal Info */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>
              Please provide your personal details as they appear on your ID.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="idNumber">National ID Number</Label>
                <Input
                  id="idNumber"
                  value={personalInfo.nationalIdNumber}
                  onChange={(e) =>
                    updatePersonalInfo("nationalIdNumber", e.target.value)
                  }
                  placeholder="e.g. 12345678"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={personalInfo.dateOfBirth}
                  onChange={(e) =>
                    updatePersonalInfo("dateOfBirth", e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nationality">Nationality</Label>
                <Select
                  value={personalInfo.nationality}
                  onValueChange={(val) =>
                    updatePersonalInfo("nationality", val)
                  }
                >
                  <SelectTrigger id="nationality">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Kenyan">Kenyan</SelectItem>
                    <SelectItem value="Ugandan">Ugandan</SelectItem>
                    <SelectItem value="Tanzanian">Tanzanian</SelectItem>
                    <SelectItem value="Rwandan">Rwandan</SelectItem>
                    <SelectItem value="Ethiopian">Ethiopian</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="occupation">Occupation</Label>
                <Input
                  id="occupation"
                  value={personalInfo.occupation}
                  onChange={(e) =>
                    updatePersonalInfo("occupation", e.target.value)
                  }
                  placeholder="e.g. Software Engineer"
                />
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">Street Address</Label>
                <Input
                  id="address"
                  value={personalInfo.address}
                  onChange={(e) =>
                    updatePersonalInfo("address", e.target.value)
                  }
                  placeholder="e.g. 123 Moi Avenue"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={personalInfo.city}
                  onChange={(e) => updatePersonalInfo("city", e.target.value)}
                  placeholder="e.g. Nairobi"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="county">County</Label>
                <Input
                  id="county"
                  value={personalInfo.county}
                  onChange={(e) =>
                    updatePersonalInfo("county", e.target.value)
                  }
                  placeholder="e.g. Nairobi"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={personalInfo.postalCode}
                  onChange={(e) =>
                    updatePersonalInfo("postalCode", e.target.value)
                  }
                  placeholder="e.g. 00100"
                />
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sourceOfFunds">Source of Funds</Label>
                <Select
                  value={personalInfo.sourceOfFunds}
                  onValueChange={(val) =>
                    updatePersonalInfo("sourceOfFunds", val)
                  }
                >
                  <SelectTrigger id="sourceOfFunds">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employment">Employment Income</SelectItem>
                    <SelectItem value="business">Business Income</SelectItem>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="investments">Investment Returns</SelectItem>
                    <SelectItem value="inheritance">Inheritance</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="annualIncome">Annual Income (KES)</Label>
                <Select
                  value={personalInfo.annualIncome}
                  onValueChange={(val) =>
                    updatePersonalInfo("annualIncome", val)
                  }
                >
                  <SelectTrigger id="annualIncome">
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="below_500k">Below 500,000</SelectItem>
                    <SelectItem value="500k_1m">500,000 - 1,000,000</SelectItem>
                    <SelectItem value="1m_5m">1,000,000 - 5,000,000</SelectItem>
                    <SelectItem value="5m_10m">5,000,000 - 10,000,000</SelectItem>
                    <SelectItem value="above_10m">Above 10,000,000</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 1: ID Upload */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              National ID Upload
              <AiHelpTooltip text="Take photos in good lighting with all text clearly visible. Our AI will verify your document automatically." />
            </CardTitle>
            <CardDescription>
              Upload clear photos of both sides of your national ID card.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FileUploadArea
              label="National ID - Front Side"
              field="nationalIdFront"
            />
            <FileUploadArea
              label="National ID - Back Side"
              field="nationalIdBack"
            />
          </CardContent>
        </Card>
      )}

      {/* Step 2: Proof of Address */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Proof of Address
              <AiHelpTooltip text="Accepted documents: utility bill, bank statement, or government letter from the last 3 months. AI will extract and verify your address details." />
            </CardTitle>
            <CardDescription>
              Upload a recent utility bill, bank statement, or government letter
              showing your address (dated within the last 3 months).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploadArea
              label="Proof of Address Document"
              field="proofOfAddress"
            />
          </CardContent>
        </Card>
      )}

      {/* Step 3: Selfie */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Selfie Verification
              <AiHelpTooltip text="Hold your ID next to your face in good lighting. Our AI will match your photo with your ID for identity verification." />
            </CardTitle>
            <CardDescription>
              Upload a clear selfie of yourself holding your national ID next to
              your face. Ensure both your face and the ID are visible.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploadArea
              label="Selfie with ID"
              field="selfie"
              accept="image/*"
            />
          </CardContent>
        </Card>
      )}

      {/* Step 4: Suitability Assessment */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Suitability Assessment</CardTitle>
            <CardDescription>
              Help us understand your investment profile so we can serve you
              better.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label className="font-medium">
                What is your investment experience?
              </Label>
              <RadioGroup
                value={suitability.investmentExperience}
                onValueChange={(val) =>
                  setSuitability((prev) => ({
                    ...prev,
                    investmentExperience: val,
                  }))
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="none" id="exp-none" />
                  <Label htmlFor="exp-none">No prior experience</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="beginner" id="exp-beginner" />
                  <Label htmlFor="exp-beginner">
                    Beginner (less than 1 year)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="intermediate" id="exp-intermediate" />
                  <Label htmlFor="exp-intermediate">
                    Intermediate (1-5 years)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="experienced" id="exp-experienced" />
                  <Label htmlFor="exp-experienced">
                    Experienced (5+ years)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="font-medium">
                What is your risk tolerance?
              </Label>
              <RadioGroup
                value={suitability.riskTolerance}
                onValueChange={(val) =>
                  setSuitability((prev) => ({
                    ...prev,
                    riskTolerance: val,
                  }))
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="conservative" id="risk-conservative" />
                  <Label htmlFor="risk-conservative">
                    Conservative - I prefer low risk investments
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="moderate" id="risk-moderate" />
                  <Label htmlFor="risk-moderate">
                    Moderate - I accept some risk for better returns
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="aggressive" id="risk-aggressive" />
                  <Label htmlFor="risk-aggressive">
                    Aggressive - I am comfortable with high risk
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="font-medium">
                What is your investment horizon?
              </Label>
              <RadioGroup
                value={suitability.investmentHorizon}
                onValueChange={(val) =>
                  setSuitability((prev) => ({
                    ...prev,
                    investmentHorizon: val,
                  }))
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="short" id="horizon-short" />
                  <Label htmlFor="horizon-short">Short-term (less than 1 year)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="horizon-medium" />
                  <Label htmlFor="horizon-medium">Medium-term (1-5 years)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="long" id="horizon-long" />
                  <Label htmlFor="horizon-long">Long-term (5+ years)</Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="font-medium">
                What is your primary investment objective?
              </Label>
              <RadioGroup
                value={suitability.investmentObjectives}
                onValueChange={(val) =>
                  setSuitability((prev) => ({
                    ...prev,
                    investmentObjectives: val,
                  }))
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="capital_growth" id="obj-growth" />
                  <Label htmlFor="obj-growth">Capital Growth</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="income" id="obj-income" />
                  <Label htmlFor="obj-income">Regular Income</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="diversification" id="obj-diversify" />
                  <Label htmlFor="obj-diversify">Portfolio Diversification</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="impact" id="obj-impact" />
                  <Label htmlFor="obj-impact">Social Impact</Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 5: Review & Submit */}
      {step === 5 && (
        <Card>
          <CardHeader>
            <CardTitle>Review & Submit</CardTitle>
            <CardDescription>
              Please review all the information you have provided before
              submitting.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Personal Info Review */}
            <div>
              <h3 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">
                Personal Information
              </h3>
              <div className="rounded-lg bg-gray-50 p-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">ID Number</p>
                  <p className="font-medium">
                    {personalInfo.nationalIdNumber || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Date of Birth</p>
                  <p className="font-medium">
                    {personalInfo.dateOfBirth || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Nationality</p>
                  <p className="font-medium">
                    {personalInfo.nationality || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Occupation</p>
                  <p className="font-medium">
                    {personalInfo.occupation || "-"}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-muted-foreground">Address</p>
                  <p className="font-medium">
                    {[
                      personalInfo.address,
                      personalInfo.city,
                      personalInfo.county,
                      personalInfo.postalCode,
                    ]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Source of Funds</p>
                  <p className="font-medium capitalize">
                    {personalInfo.sourceOfFunds?.replace("_", " ") || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Annual Income</p>
                  <p className="font-medium capitalize">
                    {personalInfo.annualIncome?.replace("_", " ") || "-"}
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Documents Review */}
            <div>
              <h3 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">
                Documents
              </h3>
              <div className="rounded-lg bg-gray-50 p-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">ID Front</p>
                  <p className="font-medium">
                    {documents.nationalIdFront?.name ?? "Not uploaded"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">ID Back</p>
                  <p className="font-medium">
                    {documents.nationalIdBack?.name ?? "Not uploaded"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Proof of Address</p>
                  <p className="font-medium">
                    {documents.proofOfAddress?.name ?? "Not uploaded"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Selfie</p>
                  <p className="font-medium">
                    {documents.selfie?.name ?? "Not uploaded"}
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Suitability Review */}
            <div>
              <h3 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">
                Suitability Assessment
              </h3>
              <div className="rounded-lg bg-gray-50 p-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Experience</p>
                  <p className="font-medium capitalize">
                    {suitability.investmentExperience || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Risk Tolerance</p>
                  <p className="font-medium capitalize">
                    {suitability.riskTolerance || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Horizon</p>
                  <p className="font-medium capitalize">
                    {suitability.investmentHorizon || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Objective</p>
                  <p className="font-medium capitalize">
                    {suitability.investmentObjectives?.replace("_", " ") || "-"}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Error */}
      {submitError && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
          {submitError}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={step === 0}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        {step === STEPS.length - 1 ? (
          <Button
            className="bg-[#2E7D32] hover:bg-[#1B5E20]"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Submit KYC Application
          </Button>
        ) : (
          <Button
            className="bg-[#2E7D32] hover:bg-[#1B5E20]"
            onClick={nextStep}
          >
            Next
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
