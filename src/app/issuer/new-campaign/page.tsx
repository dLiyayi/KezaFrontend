"use client";
import { useState, useCallback, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Send,
  CheckCircle2,
  Plus,
  Trash2,
  Upload,
  FileText,
  Info,
  ImagePlus,
  X,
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateCampaign, useCampaign, useUpdateCampaign, useSubmitCampaign, useUploadCampaignMedia } from "@/lib/hooks/useCampaigns";
import { campaignsApi } from "@/lib/api/campaigns";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { IndustryType, CampaignType, TeamMember } from "@/lib/types";
import { AiOptimizerPanel } from "@/components/issuer/AiOptimizerPanel";

const STEPS = [
  { number: 1, title: "Basic Info" },
  { number: 2, title: "Team" },
  { number: 3, title: "Financials" },
  { number: 4, title: "Pricing" },
  { number: 5, title: "Documents" },
  { number: 6, title: "Media" },
  { number: 7, title: "Review" },
];

const INDUSTRIES: { value: IndustryType; label: string }[] = [
  { value: "TECHNOLOGY", label: "Technology" },
  { value: "AGRICULTURE", label: "Agriculture" },
  { value: "HEALTHCARE", label: "Healthcare" },
  { value: "FINANCE", label: "Finance" },
  { value: "ENERGY", label: "Energy" },
  { value: "REAL_ESTATE", label: "Real Estate" },
  { value: "EDUCATION", label: "Education" },
  { value: "MANUFACTURING", label: "Manufacturing" },
  { value: "RETAIL", label: "Retail" },
  { value: "OTHER", label: "Other" },
];

const CAMPAIGN_TYPES: { value: CampaignType; label: string }[] = [
  { value: "EQUITY", label: "Equity" },
  { value: "CONVERTIBLE_NOTE", label: "Convertible Note" },
  { value: "REVENUE_SHARE", label: "Revenue Share" },
  { value: "SAFE", label: "SAFE" },
];

const DOCUMENT_TYPES = [
  { key: "certificate_of_incorporation", label: "Certificate of Incorporation", description: "Official company registration document" },
  { key: "tax_compliance", label: "Tax Compliance Certificate", description: "Valid tax compliance certificate from KRA" },
  { key: "business_plan", label: "Business Plan", description: "Detailed business plan document" },
  { key: "financial_statements", label: "Financial Statements", description: "Audited financial statements" },
  { key: "pitch_deck", label: "Pitch Deck", description: "Investor pitch deck presentation" },
];

interface BasicInfo {
  companyName: string;
  title: string;
  description: string;
  shortDescription: string;
  industry: IndustryType | "";
  offeringType: CampaignType | "";
}

interface TeamMemberForm {
  id: string;
  name: string;
  title: string;
  bio: string;
  linkedinUrl: string;
}

interface Financials {
  revenue: string;
  projections: string;
}

interface Pricing {
  targetAmount: string;
  minInvestment: string;
  maxInvestment: string;
  sharePrice: string;
  totalShares: string;
  valuation: string;
  startDate: string;
  endDate: string;
}

interface DocumentUpload {
  key: string;
  file: File | null;
  fileName: string;
}

export default function NewCampaignPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-[#2E7D32] border-t-transparent" /></div>}>
      <NewCampaignContent />
    </Suspense>
  );
}

function NewCampaignContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const createCampaign = useCreateCampaign();
  const updateCampaignMutation = useUpdateCampaign();
  const submitCampaign = useSubmitCampaign();
  const uploadMedia = useUploadCampaignMedia();
  const { data: existingCampaign } = useCampaign(editId ?? "");
  const [dataLoaded, setDataLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1: Basic Info
  const [basicInfo, setBasicInfo] = useState<BasicInfo>({
    companyName: "",
    title: "",
    description: "",
    shortDescription: "",
    industry: "",
    offeringType: "",
  });

  // Step 2: Team Members
  const [teamMembers, setTeamMembers] = useState<TeamMemberForm[]>([
    { id: "1", name: "", title: "", bio: "", linkedinUrl: "" },
  ]);

  // Step 3: Financials
  const [financials, setFinancials] = useState<Financials>({
    revenue: "",
    projections: "",
  });

  // Step 4: Pricing
  const [pricing, setPricing] = useState<Pricing>({
    targetAmount: "",
    minInvestment: "",
    maxInvestment: "",
    sharePrice: "",
    totalShares: "",
    valuation: "",
    startDate: "",
    endDate: "",
  });

  // Step 5: Documents
  const [documents, setDocuments] = useState<DocumentUpload[]>(
    DOCUMENT_TYPES.map((dt) => ({ key: dt.key, file: null, fileName: "" }))
  );

  // Media images (cover/listing images)
  const [mediaImages, setMediaImages] = useState<{ file: File; preview: string }[]>([]);

  // Load existing campaign data when editing
  useEffect(() => {
    if (editId && existingCampaign && !dataLoaded) {
      setBasicInfo({
        companyName: existingCampaign.companyName || "",
        title: existingCampaign.title || "",
        description: existingCampaign.description || "",
        shortDescription: existingCampaign.tagline || "",
        industry: (existingCampaign.industry as IndustryType) || "",
        offeringType: (existingCampaign.offeringType as CampaignType) || "",
      });
      if (existingCampaign.teamMembers?.length) {
        setTeamMembers(
          existingCampaign.teamMembers.map((m) => ({
            id: m.id,
            name: m.name,
            title: m.title,
            bio: m.bio || "",
            linkedinUrl: m.linkedinUrl || "",
          }))
        );
      }
      setPricing({
        targetAmount: existingCampaign.targetAmount ? String(existingCampaign.targetAmount) : "",
        minInvestment: existingCampaign.minInvestment ? String(existingCampaign.minInvestment) : "",
        maxInvestment: existingCampaign.maxInvestment ? String(existingCampaign.maxInvestment) : "",
        sharePrice: existingCampaign.sharePrice ? String(existingCampaign.sharePrice) : "",
        totalShares: existingCampaign.totalShares ? String(existingCampaign.totalShares) : "",
        valuation: existingCampaign.valuation ? String(existingCampaign.valuation) : "",
        startDate: existingCampaign.startDate ? existingCampaign.startDate.split("T")[0] : "",
        endDate: existingCampaign.endDate ? existingCampaign.endDate.split("T")[0] : "",
      });
      setDataLoaded(true);
    }
  }, [editId, existingCampaign, dataLoaded]);

  const validateStep = useCallback(
    (step: number): boolean => {
      const newErrors: Record<string, string> = {};

      if (step === 1) {
        if (!basicInfo.companyName.trim()) newErrors.companyName = "Company name is required";
        if (!basicInfo.title.trim()) newErrors.title = "Campaign title is required";
        if (!basicInfo.description.trim()) newErrors.description = "Description is required";
        if (!basicInfo.shortDescription.trim()) newErrors.shortDescription = "Short description is required";
        if (!basicInfo.industry) newErrors.industry = "Please select an industry";
        if (!basicInfo.offeringType) newErrors.offeringType = "Please select a campaign type";
      }

      if (step === 2) {
        teamMembers.forEach((member, idx) => {
          if (!member.name.trim()) newErrors[`team_${idx}_name`] = "Name is required";
          if (!member.title.trim()) newErrors[`team_${idx}_title`] = "Title is required";
        });
      }

      if (step === 4) {
        if (!pricing.targetAmount) newErrors.targetAmount = "Funding goal is required";
        if (!pricing.minInvestment) newErrors.minInvestment = "Minimum investment is required";
        if (!pricing.sharePrice) newErrors.sharePrice = "Share price is required";
        if (!pricing.totalShares) newErrors.totalShares = "Total shares is required";
        if (!pricing.startDate) newErrors.startDate = "Start date is required";
        if (!pricing.endDate) newErrors.endDate = "End date is required";
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    },
    [basicInfo, teamMembers, pricing]
  );

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 7));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const addTeamMember = () => {
    setTeamMembers((prev) => [
      ...prev,
      { id: String(Date.now()), name: "", title: "", bio: "", linkedinUrl: "" },
    ]);
  };

  const removeTeamMember = (id: string) => {
    if (teamMembers.length > 1) {
      setTeamMembers((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const updateTeamMember = (id: string, field: keyof TeamMemberForm, value: string) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const handleDocumentChange = (key: string, file: File | null) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.key === key ? { ...d, file, fileName: file?.name ?? "" } : d
      )
    );
  };

  const handleSaveDraft = () => {
    const campaignData = {
      companyName: basicInfo.companyName,
      title: basicInfo.title,
      description: basicInfo.description,
      tagline: basicInfo.shortDescription,
      industry: basicInfo.industry as IndustryType,
      offeringType: basicInfo.offeringType as CampaignType,
      targetAmount: Number(pricing.targetAmount) || 0,
      minInvestment: Number(pricing.minInvestment) || 0,
      maxInvestment: Number(pricing.maxInvestment) || 0,
      sharePrice: Number(pricing.sharePrice) || 0,
      totalShares: Number(pricing.totalShares) || 0,
      valuation: Number(pricing.valuation) || 0,
      startDate: pricing.startDate,
      endDate: pricing.endDate,
      teamMembers: teamMembers
        .filter((m) => m.name.trim())
        .map((m) => ({
          id: m.id,
          name: m.name,
          title: m.title,
          bio: m.bio,
          linkedinUrl: m.linkedinUrl,
        })),
    };

    if (editId) {
      updateCampaignMutation.mutate(
        { id: editId, data: campaignData },
        { onSuccess: () => router.push("/issuer/campaigns") }
      );
    } else {
      createCampaign.mutate(campaignData, {
        onSuccess: () => router.push("/issuer/campaigns"),
      });
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(4)) {
      return;
    }
    setIsSubmitting(true);

    try {
      // Step 1: Create draft or use existing campaign
      let campaignId: string;
      if (editId) {
        campaignId = editId;
      } else {
        const created = await createCampaign.mutateAsync({ offeringType: basicInfo.offeringType as CampaignType });
        campaignId = created.id;
      }

      // Step 2: Update wizard step 1 — Company Info
      await campaignsApi.update(campaignId, {
        companyName: basicInfo.companyName,
        industry: basicInfo.industry as IndustryType,
      }, 1);

      // Step 3: Update wizard step 2 — Offering Details
      await campaignsApi.update(campaignId, {
        offeringType: basicInfo.offeringType as CampaignType,
        targetAmount: Number(pricing.targetAmount) || 0,
        sharePrice: Number(pricing.sharePrice) || 0,
        totalShares: Number(pricing.totalShares) || 0,
        minInvestment: Number(pricing.minInvestment) || 0,
        maxInvestment: Number(pricing.maxInvestment) || undefined,
        startDate: pricing.startDate ? new Date(pricing.startDate).toISOString() : undefined,
        endDate: pricing.endDate ? new Date(pricing.endDate).toISOString() : undefined,
      }, 2);

      // Step 4: Update wizard step 3 — Pitch Content
      await campaignsApi.update(campaignId, {
        title: basicInfo.title,
        tagline: basicInfo.shortDescription,
        description: basicInfo.description,
      }, 3);

      // Step 5: Upload media images if any
      for (const img of mediaImages) {
        await uploadMedia.mutateAsync({ campaignId, file: img.file, mediaType: "COVER_IMAGE" });
      }

      // Step 6: Submit the campaign for review
      await submitCampaign.mutateAsync(campaignId);

      router.push("/issuer/campaigns");
    } catch {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {editId ? "Edit Campaign" : "Create New Campaign"}
        </h1>
        <p className="text-muted-foreground">
          Fill in the details below to create your fundraising campaign.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-between overflow-x-auto pb-2">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          return (
            <div key={step.number} className="flex items-center min-w-0">
              <button
                onClick={() => {
                  if (isCompleted) setCurrentStep(step.number);
                }}
                className="flex flex-col items-center"
                disabled={!isCompleted && !isCurrent}
              >
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors",
                    isCompleted
                      ? "border-[#2E7D32] bg-[#2E7D32] text-white"
                      : isCurrent
                      ? "border-[#2E7D32] bg-[#2E7D32]/10 text-[#2E7D32]"
                      : "border-gray-200 bg-white text-gray-400"
                  )}
                >
                  {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : step.number}
                </div>
                <span
                  className={cn(
                    "text-xs mt-1.5 whitespace-nowrap",
                    isCurrent ? "font-semibold text-[#2E7D32]" : "text-muted-foreground"
                  )}
                >
                  {step.title}
                </span>
              </button>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 w-8 sm:w-12 mx-1",
                    isCompleted ? "bg-[#2E7D32]" : "bg-gray-200"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Basic Info */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Provide the fundamental details about your company and campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={basicInfo.companyName}
                  onChange={(e) => setBasicInfo({ ...basicInfo, companyName: e.target.value })}
                  placeholder="e.g. Safaricom Ltd"
                />
                {errors.companyName && (
                  <p className="text-xs text-red-500">{errors.companyName}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Campaign Title *</Label>
                <Input
                  id="title"
                  value={basicInfo.title}
                  onChange={(e) => setBasicInfo({ ...basicInfo, title: e.target.value })}
                  placeholder="e.g. Series A Funding Round"
                />
                {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shortDescription">Short Description *</Label>
              <Input
                id="shortDescription"
                value={basicInfo.shortDescription}
                onChange={(e) => setBasicInfo({ ...basicInfo, shortDescription: e.target.value })}
                placeholder="A brief one-line summary of your campaign"
                maxLength={150}
              />
              {errors.shortDescription && (
                <p className="text-xs text-red-500">{errors.shortDescription}</p>
              )}
              <p className="text-xs text-muted-foreground">
                {basicInfo.shortDescription.length}/150 characters
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Full Description *</Label>
              <Textarea
                id="description"
                value={basicInfo.description}
                onChange={(e) => setBasicInfo({ ...basicInfo, description: e.target.value })}
                placeholder="Describe your company, what you do, your mission, and why investors should be excited..."
                rows={6}
              />
              {errors.description && (
                <p className="text-xs text-red-500">{errors.description}</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Industry *</Label>
                <Select
                  value={basicInfo.industry}
                  onValueChange={(value) =>
                    setBasicInfo({ ...basicInfo, industry: value as IndustryType })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map((ind) => (
                      <SelectItem key={ind.value} value={ind.value}>
                        {ind.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.industry && (
                  <p className="text-xs text-red-500">{errors.industry}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Campaign Type *</Label>
                <Select
                  value={basicInfo.offeringType}
                  onValueChange={(value) =>
                    setBasicInfo({ ...basicInfo, offeringType: value as CampaignType })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select campaign type" />
                  </SelectTrigger>
                  <SelectContent>
                    {CAMPAIGN_TYPES.map((ct) => (
                      <SelectItem key={ct.value} value={ct.value}>
                        {ct.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.offeringType && (
                  <p className="text-xs text-red-500">{errors.offeringType}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Team Members */}
      {currentStep === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>
              Add key team members who will be visible to potential investors.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {teamMembers.map((member, index) => (
              <div key={member.id}>
                {index > 0 && <Separator className="mb-6" />}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">Team Member {index + 1}</h4>
                    {teamMembers.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTeamMember(member.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        Remove
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Full Name *</Label>
                      <Input
                        value={member.name}
                        onChange={(e) => updateTeamMember(member.id, "name", e.target.value)}
                        placeholder="e.g. Jane Doe"
                      />
                      {errors[`team_${index}_name`] && (
                        <p className="text-xs text-red-500">{errors[`team_${index}_name`]}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label>Title / Role *</Label>
                      <Input
                        value={member.title}
                        onChange={(e) => updateTeamMember(member.id, "title", e.target.value)}
                        placeholder="e.g. CEO & Co-Founder"
                      />
                      {errors[`team_${index}_title`] && (
                        <p className="text-xs text-red-500">{errors[`team_${index}_title`]}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Bio</Label>
                    <Textarea
                      value={member.bio}
                      onChange={(e) => updateTeamMember(member.id, "bio", e.target.value)}
                      placeholder="Brief background and experience..."
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>LinkedIn URL</Label>
                    <Input
                      value={member.linkedinUrl}
                      onChange={(e) => updateTeamMember(member.id, "linkedinUrl", e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                    />
                  </div>
                </div>
              </div>
            ))}
            <Button variant="outline" onClick={addTeamMember} className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Add Team Member
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Financials */}
      {currentStep === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Financial Information</CardTitle>
            <CardDescription>
              Provide financial details about your company. This helps build investor confidence.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Financial Transparency</p>
                  <p className="text-sm text-blue-700">
                    Detailed financials increase investor trust. You can upload supporting documents in the next step.
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="revenue">Revenue Summary</Label>
              <Textarea
                id="revenue"
                value={financials.revenue}
                onChange={(e) => setFinancials({ ...financials, revenue: e.target.value })}
                placeholder="Describe your current revenue, growth rate, and key financial metrics..."
                rows={5}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="projections">Financial Projections</Label>
              <Textarea
                id="projections"
                value={financials.projections}
                onChange={(e) => setFinancials({ ...financials, projections: e.target.value })}
                placeholder="Outline your financial projections for the next 3-5 years..."
                rows={5}
              />
            </div>
            <div className="space-y-2">
              <Label>Upload Financial Documents</Label>
              <div className="rounded-lg border-2 border-dashed p-6 text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Drag and drop financial documents here, or click to browse
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Supported formats: PDF, XLSX, CSV (Max 10MB each)
                </p>
                <Button variant="outline" size="sm" className="mt-3">
                  Browse Files
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Pricing */}
      {currentStep === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Pricing & Investment Terms</CardTitle>
            <CardDescription>
              Set the financial parameters for your fundraising campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="targetAmount">Funding Goal (KES) *</Label>
                <Input
                  id="targetAmount"
                  type="number"
                  value={pricing.targetAmount}
                  onChange={(e) => setPricing({ ...pricing, targetAmount: e.target.value })}
                  placeholder="e.g. 10000000"
                />
                {errors.targetAmount && (
                  <p className="text-xs text-red-500">{errors.targetAmount}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="valuation">Company Valuation (KES)</Label>
                <Input
                  id="valuation"
                  type="number"
                  value={pricing.valuation}
                  onChange={(e) => setPricing({ ...pricing, valuation: e.target.value })}
                  placeholder="e.g. 50000000"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="minInvestment">Minimum Investment (KES) *</Label>
                <Input
                  id="minInvestment"
                  type="number"
                  value={pricing.minInvestment}
                  onChange={(e) => setPricing({ ...pricing, minInvestment: e.target.value })}
                  placeholder="e.g. 5000"
                />
                {errors.minInvestment && (
                  <p className="text-xs text-red-500">{errors.minInvestment}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxInvestment">Maximum Investment (KES)</Label>
                <Input
                  id="maxInvestment"
                  type="number"
                  value={pricing.maxInvestment}
                  onChange={(e) => setPricing({ ...pricing, maxInvestment: e.target.value })}
                  placeholder="e.g. 5000000"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sharePrice">Share Price (KES) *</Label>
                <Input
                  id="sharePrice"
                  type="number"
                  value={pricing.sharePrice}
                  onChange={(e) => setPricing({ ...pricing, sharePrice: e.target.value })}
                  placeholder="e.g. 100"
                />
                {errors.sharePrice && (
                  <p className="text-xs text-red-500">{errors.sharePrice}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalShares">Total Shares Available *</Label>
                <Input
                  id="totalShares"
                  type="number"
                  value={pricing.totalShares}
                  onChange={(e) => setPricing({ ...pricing, totalShares: e.target.value })}
                  placeholder="e.g. 100000"
                />
                {errors.totalShares && (
                  <p className="text-xs text-red-500">{errors.totalShares}</p>
                )}
              </div>
            </div>
            <Separator />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startDate">Campaign Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={pricing.startDate}
                  onChange={(e) => setPricing({ ...pricing, startDate: e.target.value })}
                />
                {errors.startDate && (
                  <p className="text-xs text-red-500">{errors.startDate}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Campaign End Date *</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={pricing.endDate}
                  onChange={(e) => setPricing({ ...pricing, endDate: e.target.value })}
                />
                {errors.endDate && (
                  <p className="text-xs text-red-500">{errors.endDate}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 5: Documents */}
      {currentStep === 5 && (
        <Card>
          <CardHeader>
            <CardTitle>Required Documents</CardTitle>
            <CardDescription>
              Upload the required documents for your campaign. All documents will be reviewed by our AI system and compliance team.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {DOCUMENT_TYPES.map((docType) => {
              const doc = documents.find((d) => d.key === docType.key);
              return (
                <div
                  key={docType.key}
                  className="rounded-lg border p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <FileText className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">{docType.label}</p>
                        <p className="text-xs text-muted-foreground">{docType.description}</p>
                        {doc?.fileName && (
                          <Badge variant="secondary" className="mt-2 bg-green-100 text-green-800">
                            {doc.fileName}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor={`doc-${docType.key}`} className="cursor-pointer">
                        <div className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-gray-50 transition-colors">
                          <Upload className="h-4 w-4" />
                          {doc?.fileName ? "Replace" : "Upload"}
                        </div>
                      </Label>
                      <input
                        id={`doc-${docType.key}`}
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          handleDocumentChange(docType.key, file);
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Step 6: Media Images */}
      {currentStep === 6 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImagePlus className="h-5 w-5" />
              Campaign Media
            </CardTitle>
            <CardDescription>
              Upload cover images and photos to make your campaign listing more vibrant and attractive to investors.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border-2 border-dashed p-6 text-center">
              <ImagePlus className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm font-medium">Upload Campaign Images</p>
              <p className="text-xs text-muted-foreground mt-1 mb-3">
                Add cover images, product photos, or team pictures. PNG, JPG up to 5MB each.
              </p>
              <Label htmlFor="media-upload" className="cursor-pointer">
                <div className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50 transition-colors">
                  <Upload className="h-4 w-4" />
                  Browse Images
                </div>
              </Label>
              <input
                id="media-upload"
                type="file"
                className="hidden"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  const newImages = files.map((file) => ({
                    file,
                    preview: URL.createObjectURL(file),
                  }));
                  setMediaImages((prev) => [...prev, ...newImages]);
                  e.target.value = "";
                }}
              />
            </div>

            {mediaImages.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-medium">Uploaded Images ({mediaImages.length})</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {mediaImages.map((img, idx) => (
                    <div key={idx} className="relative group rounded-lg overflow-hidden border">
                      <img
                        src={img.preview}
                        alt={`Campaign image ${idx + 1}`}
                        className="w-full h-32 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          URL.revokeObjectURL(img.preview);
                          setMediaImages((prev) => prev.filter((_, i) => i !== idx));
                        }}
                        className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1">
                        <p className="text-xs text-white truncate">{img.file.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Image Tips</p>
                  <p className="text-sm text-blue-700">
                    The first image will be used as the campaign cover on the listing page. Add multiple images to showcase your product, team, and office.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 7: Review */}
      {currentStep === 7 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Review Your Campaign</CardTitle>
              <CardDescription>
                Please review all the information before submitting. You can go back to any step to make changes.
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Basic Info Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Basic Information</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setCurrentStep(1)}>
                Edit
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Company Name</p>
                  <p className="text-sm font-medium">{basicInfo.companyName || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Campaign Title</p>
                  <p className="text-sm font-medium">{basicInfo.title || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Industry</p>
                  <p className="text-sm font-medium">
                    {basicInfo.industry ? basicInfo.industry.replace("_", " ") : "Not selected"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Campaign Type</p>
                  <p className="text-sm font-medium">
                    {basicInfo.offeringType ? basicInfo.offeringType.replace("_", " ") : "Not selected"}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Short Description</p>
                <p className="text-sm">{basicInfo.shortDescription || "Not provided"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Team Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Team Members ({teamMembers.filter((m) => m.name).length})</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setCurrentStep(2)}>
                Edit
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {teamMembers
                  .filter((m) => m.name.trim())
                  .map((member) => (
                    <div key={member.id} className="flex items-center gap-3 py-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2E7D32]/10 text-[#2E7D32] text-sm font-medium">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{member.name}</p>
                        <p className="text-xs text-muted-foreground">{member.title}</p>
                      </div>
                    </div>
                  ))}
                {teamMembers.filter((m) => m.name.trim()).length === 0 && (
                  <p className="text-sm text-muted-foreground">No team members added</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pricing Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Pricing & Terms</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setCurrentStep(4)}>
                Edit
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Funding Goal</p>
                  <p className="text-sm font-medium">
                    {pricing.targetAmount ? formatCurrency(Number(pricing.targetAmount)) : "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Share Price</p>
                  <p className="text-sm font-medium">
                    {pricing.sharePrice ? formatCurrency(Number(pricing.sharePrice)) : "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Shares</p>
                  <p className="text-sm font-medium">
                    {pricing.totalShares ? Number(pricing.totalShares).toLocaleString() : "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Min Investment</p>
                  <p className="text-sm font-medium">
                    {pricing.minInvestment ? formatCurrency(Number(pricing.minInvestment)) : "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Max Investment</p>
                  <p className="text-sm font-medium">
                    {pricing.maxInvestment ? formatCurrency(Number(pricing.maxInvestment)) : "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Valuation</p>
                  <p className="text-sm font-medium">
                    {pricing.valuation ? formatCurrency(Number(pricing.valuation)) : "Not set"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Start Date</p>
                  <p className="text-sm font-medium">{pricing.startDate || "Not set"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">End Date</p>
                  <p className="text-sm font-medium">{pricing.endDate || "Not set"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Documents</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setCurrentStep(5)}>
                Edit
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {DOCUMENT_TYPES.map((docType) => {
                  const doc = documents.find((d) => d.key === docType.key);
                  return (
                    <div key={docType.key} className="flex items-center justify-between py-1.5">
                      <span className="text-sm">{docType.label}</span>
                      {doc?.fileName ? (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Uploaded
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                          Not uploaded
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Media Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Campaign Images ({mediaImages.length})</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setCurrentStep(6)}>
                Edit
              </Button>
            </CardHeader>
            <CardContent>
              {mediaImages.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {mediaImages.map((img, idx) => (
                    <div key={idx} className="rounded-lg overflow-hidden border">
                      <img
                        src={img.preview}
                        alt={`Campaign image ${idx + 1}`}
                        className="w-full h-20 object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No images uploaded</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between border-t pt-6">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSaveDraft} disabled={createCampaign.isPending || updateCampaignMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            Save Draft
          </Button>
          {currentStep < 7 ? (
            <Button onClick={handleNext} className="bg-[#2E7D32] hover:bg-[#1B5E20]">
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              disabled={isSubmitting}
            >
              <Send className="mr-2 h-4 w-4" />
              {isSubmitting ? "Submitting..." : editId ? "Update & Submit" : "Submit Campaign"}
            </Button>
          )}
        </div>
      </div>
    </div>

    {/* AI Optimizer Sidebar */}
    <div className="hidden xl:block">
      <div className="sticky top-6">
        <AiOptimizerPanel
          campaignData={{
            companyName: basicInfo.companyName,
            title: basicInfo.title,
            description: basicInfo.description,
            industry: basicInfo.industry,
            targetAmount: Number(pricing.targetAmount) || undefined,
            sharePrice: Number(pricing.sharePrice) || undefined,
          }}
        />
      </div>
    </div>
    </div>
  );
}
