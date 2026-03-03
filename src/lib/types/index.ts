// ===== USER TYPES =====
export type UserRole = "INVESTOR" | "ISSUER" | "ADMIN" | "SUPER_ADMIN";
export type KycStatus = "NOT_STARTED" | "PENDING" | "IN_REVIEW" | "APPROVED" | "REJECTED";
export type AccountStatus = "ACTIVE" | "SUSPENDED" | "DEACTIVATED";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  userType: UserRole;
  kycStatus: KycStatus;
  accountStatus?: AccountStatus;
  profileImageUrl?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  twoFactorEnabled?: boolean;
  preferredLanguage?: string;
  bio?: string;
  authProvider?: string | null;
  roles?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  userType: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

// ===== CAMPAIGN TYPES =====
export type CampaignStatus = "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "LIVE" | "FUNDED" | "CLOSED" | "REJECTED" | "CANCELLED";
export type CampaignType = "EQUITY" | "CONVERTIBLE_NOTE" | "REVENUE_SHARE" | "SAFE";
export type IndustryType = "TECHNOLOGY" | "AGRICULTURE" | "HEALTHCARE" | "FINANCE" | "ENERGY" | "REAL_ESTATE" | "EDUCATION" | "MANUFACTURING" | "RETAIL" | "OTHER";

export interface Campaign {
  id: string;
  companyName: string;
  title: string;
  description: string;
  tagline: string;
  industry: IndustryType;
  offeringType: CampaignType;
  status: CampaignStatus;
  targetAmount: number;
  minInvestment: number;
  maxInvestment: number;
  raisedAmount: number;
  investorCount: number;
  sharePrice: number;
  totalShares: number;
  soldShares?: number;
  valuation: number;
  startDate: string;
  endDate: string;
  logoUrl?: string;
  coverImageUrl?: string;
  pitchVideoUrl?: string;
  pitchDeckUrl?: string;
  issuerId: string;
  issuerName?: string;
  slug?: string;
  wizardStep?: number;
  companyRegistrationNumber?: string;
  companyWebsite?: string;
  companyAddress?: string;
  financialProjections?: string;
  riskFactors?: string;
  useOfFunds?: string;
  aiRiskScore?: number;
  media: CampaignMedia[];
  teamMembers: TeamMember[];
  updates?: CampaignUpdate[];
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMedia {
  id: string;
  fileName: string;
  mediaType: string;
  url: string;
  uploadedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  bio: string;
  photoUrl?: string;
  linkedinUrl?: string;
}

export interface CampaignUpdate {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface CampaignFilters {
  industry?: IndustryType;
  offeringType?: CampaignType;
  status?: CampaignStatus;
  minTarget?: number;
  maxTarget?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  page?: number;
  size?: number;
  keyword?: string;
}

// ===== INVESTMENT TYPES =====
export type InvestmentStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED" | "FAILED" | "REFUNDED";
export type PaymentMethod = "MPESA" | "KCB_BANK" | "CARD" | "BANK_TRANSFER";

export interface Investment {
  id: string;
  campaignId: string;
  campaignName?: string;
  investorId: string;
  amount: number;
  shares: number;
  sharePrice: number;
  status: InvestmentStatus;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  cancellable?: boolean;
  coolingOffExpiresAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvestmentRequest {
  campaignId: string;
  amount: number;
  paymentMethod: PaymentMethod;
}

export interface Portfolio {
  totalValue?: number;
  totalInvested: number;
  totalReturns?: number;
  returnPercentage?: number;
  activeInvestments?: number;
  investments: PortfolioInvestment[];
  sectorDistribution?: Record<string, number>;
  monthlyPerformance?: MonthlyPerformance[];
}

export interface PortfolioInvestment {
  id: string;
  campaignId: string;
  campaignName: string;
  companyName: string;
  industry: IndustryType;
  amount: number;
  currentValue: number;
  returnPercentage: number;
  investmentDate: string;
  status: InvestmentStatus;
}

export interface MonthlyPerformance {
  month: string;
  value: number;
  invested: number;
}

// ===== PAYMENT TYPES =====
export interface PaymentInitiation {
  investmentId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  phoneNumber?: string;
  accountNumber?: string;
}

export interface PaymentResponse {
  paymentId: string;
  status: "INITIATED" | "PENDING" | "COMPLETED" | "FAILED";
  reference: string;
  instructions?: string;
}

// ===== KYC TYPES =====
export interface KycSubmission {
  personalInfo: {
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
  };
  documents: {
    nationalIdFront?: File;
    nationalIdBack?: File;
    proofOfAddress?: File;
    selfie?: File;
  };
  suitabilityAssessment: {
    investmentExperience: string;
    riskTolerance: string;
    investmentHorizon: string;
    investmentObjectives: string[];
  };
}

// ===== AI TYPES =====
export interface AiChatSession {
  id: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  context?: string;
}

export interface AiRecommendation {
  id: string;
  campaignId: string;
  campaignName: string;
  companyName: string;
  confidenceScore: number;
  reasoning: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  matchScore: number;
  createdAt: string;
}

export interface AiDueDiligenceReport {
  id: string;
  campaignId: string;
  overallScore: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  categories: AiDueDiligenceCategory[];
  recommendations: string[];
  flags: string[];
  generatedAt: string;
}

export interface AiDueDiligenceCategory {
  name: string;
  score: number;
  maxScore: number;
  items: AiDueDiligenceItem[];
}

export interface AiDueDiligenceItem {
  id: string;
  description: string;
  status: "PASS" | "FAIL" | "WARNING" | "PENDING";
  details?: string;
  aiConfidence: number;
}

export interface AiFraudAlert {
  id: string;
  type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
  userId?: string;
  campaignId?: string;
  status: "NEW" | "INVESTIGATING" | "RESOLVED" | "DISMISSED";
  createdAt: string;
}

// ===== DOCUMENT TYPES =====
export interface Document {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
  mimeType: string;
  uploadedBy: string;
  aiValidationStatus?: "PENDING" | "PROCESSING" | "PASSED" | "FAILED";
  aiConfidenceScore?: number;
  aiExtractedData?: Record<string, string>;
  createdAt: string;
}

// ===== NOTIFICATION TYPES =====
export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

// ===== ADMIN TYPES =====
export interface AdminDashboardStats {
  totalRevenue: number;
  revenueChange: number;
  averageInvestment: number;
  avgInvestmentChange: number;
  totalInvestments: number;
  investmentsChange: number;
  totalUsers: number;
  usersChange: number;
  monthlyInvestments: { month: string; amount: number }[];
  investorsByCountry: { country: string; percentage: number }[];
  sectorDistribution: { sector: string; percentage: number; color: string }[];
}

// ===== MARKETPLACE TYPES =====
export type ListingStatus = "ACTIVE" | "SOLD" | "CANCELLED" | "EXPIRED";

export interface MarketplaceListing {
  id: string;
  sellerId: string;
  sellerName?: string;
  campaignId: string;
  campaignTitle: string;
  companyName: string;
  industry: IndustryType;
  sharesListed: number;
  pricePerShare: number;
  totalPrice: number;
  originalPricePerShare?: number;
  status: ListingStatus;
  createdAt: string;
  expiresAt: string;
}

export interface MarketplaceOrder {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  campaignTitle: string;
  shares: number;
  pricePerShare: number;
  totalAmount: number;
  sellerFee?: number;
  netAmount?: number;
  status: "PENDING" | "COMPLETED" | "CANCELLED" | "FAILED";
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface CreateListingRequest {
  investmentId: string;
  sharesListed: number;
  pricePerShare: number;
  companyConsent: boolean;
}

export interface MarketplaceFilters {
  industry?: IndustryType;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  page?: number;
  size?: number;
  search?: string;
}

// ===== Q&A TYPES =====
export interface CampaignQuestion {
  id: string;
  campaignId: string;
  userId: string;
  userName: string;
  question: string;
  answer?: string;
  answeredBy?: string;
  answeredAt?: string;
  createdAt: string;
}

// ===== PAGINATION =====
export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  page: number;
  last: boolean;
}

// ===== PROFILE TYPES =====
export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  preferredLanguage?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ===== KYC DOCUMENT TYPES =====
export interface KycDocument {
  id: string;
  documentType: string;
  fileName: string;
  status: string;
  uploadedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

// ===== WATCHLIST TYPES =====
export interface WatchlistItem {
  id: string;
  campaignId: string;
  campaignTitle: string;
  companyName: string;
  addedAt: string;
}

// ===== NOTIFICATION PREFERENCE TYPES =====
export interface NotificationPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  investmentAlerts: boolean;
  campaignUpdates: boolean;
  marketingEmails: boolean;
}

// ===== INVESTMENT TIMELINE TYPES =====
export interface InvestmentTimelineEvent {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface ActivityEvent {
  id: string;
  type: string;
  title: string;
  description: string;
  entityId?: string;
  entityType?: string;
  timestamp: string;
}

// ===== AUTO-INVEST TYPES =====
export interface AutoInvestPreferences {
  id?: string;
  enabled: boolean;
  maxAmountPerCampaign: number;
  totalBudget: number;
  preferredIndustries?: string[];
  riskTolerance?: string;
  minCampaignRating?: number;
}

// ===== ANNOUNCEMENT TYPES =====
export interface Announcement {
  id: string;
  title: string;
  content: string;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnnouncementRequest {
  title: string;
  content: string;
}

// ===== PAYMENT STATUS TYPES =====
export interface PaymentStatusResponse {
  status: string;
  providerReference: string;
  amount: number;
  completedAt?: string;
}

// ===== DUE DILIGENCE TYPES =====
export interface DueDiligenceCheck {
  id: string;
  checkType: string;
  status: string;
  notes?: string;
  completedAt?: string;
}

export interface UpdateDdCheckRequest {
  status: string;
  notes?: string;
}

// ===== ANALYTICS TYPES =====
export interface AnalyticsOverview {
  totalUsers: number;
  totalInvestments: number;
  totalCampaigns: number;
  totalRevenue: number;
  [key: string]: unknown;
}

// ===== CAMPAIGN UPDATE REQUEST =====
export interface CreateCampaignUpdateRequest {
  title: string;
  content: string;
}

// ===== CAMPAIGN INTEREST TYPES =====
export interface CampaignInterestRequest {
  intendedAmount: number;
}

export interface CampaignInterestResponse {
  id: string;
  campaignId: string;
  userId: string;
  email: string;
  intendedAmount: number;
  registeredAt: string;
}

export interface CampaignInterestSummary {
  totalRegistrations: number;
  totalIntendedAmount: number;
}

// ===== FUND DISBURSEMENT TYPES =====
export interface FundDisbursementRequest {
  amount: number;
  notes: string;
}

export interface FundDisbursementResponse {
  id: string;
  campaignId: string;
  amount: number;
  disbursementType: string;
  status: string;
  referenceNumber: string;
  requestedAt: string;
  processedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ===== ISSUER ONBOARDING TYPES =====
export type IssuerApplicationStatus = "SUBMITTED" | "UNDER_REVIEW" | "ELIGIBLE" | "REJECTED" | "WITHDRAWN";

export interface IssuerApplicationRequest {
  companyName: string;
  companyRegistrationNumber: string;
  companyWebsite: string;
  industry: string;
  businessStage: string;
  fundingGoal: number;
  regulationType: string;
  pitchSummary: string;
}

export interface IssuerApplicationResponse {
  id: string;
  userId: string;
  companyName: string;
  companyRegistrationNumber: string;
  companyWebsite: string;
  industry: string;
  businessStage: string;
  fundingGoal: number;
  regulationType: string;
  pitchSummary: string;
  status: IssuerApplicationStatus;
  accountManagerId?: string;
  reviewerId?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  eligibleAt?: string;
  rejectedReason?: string;
  onboardingSteps: IssuerOnboardingStepResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface IssuerOnboardingStepResponse {
  id: string;
  phase: string;
  stepName: string;
  status: string;
  completedAt?: string;
  completedBy?: string;
  notes?: string;
}

// ===== INVESTOR ONBOARDING TYPES =====
export interface InvestorOnboardingStatus {
  emailVerified: boolean;
  profileComplete: boolean;
  investmentAccountOpen: boolean;
  kycApproved: boolean;
  accredited: boolean;
  readyToInvest: boolean;
  currentPhase: string;
  nextStep: string;
}

export interface OpenInvestmentAccountRequest {
  accountType: string;
  citizenship: string;
  maritalStatus: string;
  employmentStatus: string;
  annualIncome: string;
  netWorth: string;
  investmentExperience: string;
  riskTolerance: string;
}

export interface InvestmentAccountResponse {
  id: string;
  userId: string;
  accountType: string;
  status: string;
  citizenship: string;
  maritalStatus: string;
  employmentStatus: string;
  annualIncome: string;
  netWorth: string;
  investmentExperience: string;
  riskTolerance: string;
  openedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccreditationRequest {
  accreditationType: string;
  verificationMethod: string;
  supportingDocumentId?: string;
  finraCrdNumber?: string;
  declaredIncome?: number;
  declaredNetWorth?: number;
}

export interface AccreditationResponse {
  id: string;
  userId: string;
  accreditationType: string;
  status: string;
  verificationMethod: string;
  supportingDocumentId?: string;
  finraCrdNumber?: string;
  verifiedIncome?: number;
  verifiedNetWorth?: number;
  verifiedAt?: string;
  expiresAt?: string;
  rejectedReason?: string;
  createdAt: string;
}

// ===== INVESTMENT CERTIFICATE & AGREEMENT TYPES =====
export interface InvestmentCertificateResponse {
  certificateId: string;
  investmentId: string;
  investorName: string;
  campaignTitle: string;
  companyName: string;
  industry: string;
  investmentAmount: number;
  shares: number;
  sharePrice: number;
  currency: string;
  investmentDate: string;
  completedDate: string;
  status: string;
  certificateNumber: string;
  issuedAt: string;
}

export interface SignAgreementRequest {
  riskAcknowledged: boolean;
  agreementVersion: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface SubscriptionAgreementResponse {
  id: string;
  investmentId: string;
  userId: string;
  campaignId: string;
  agreementVersion: string;
  signedAt?: string;
  riskAcknowledged: boolean;
  countersigned: boolean;
  countersignedAt?: string;
  documentUrl?: string;
  createdAt: string;
}

// ===== AI CAMPAIGN OPTIMIZATION TYPES =====
export interface CampaignOptimizationResponse {
  campaignId: string;
  successProbability: number;
  overallAssessment: string;
  suggestions: CampaignOptimizationSuggestion[];
  pricingAnalysis: CampaignOptimizationPricingAnalysis;
  contentAnalysis: CampaignOptimizationContentAnalysis;
}

export interface CampaignOptimizationSuggestion {
  category: string;
  priority: string;
  title: string;
  description: string;
}

export interface CampaignOptimizationPricingAnalysis {
  assessment: string;
  suggestedMinInvestment: number;
  suggestedSharePrice: number;
  rationale: string;
}

export interface CampaignOptimizationContentAnalysis {
  descriptionScore: number;
  pitchScore: number;
  financialsScore: number;
  strengths: string[];
  improvements: string[];
}

// ===== AI ONBOARDING REVIEW TYPES =====
export type AiRecommendationType = "APPROVE" | "REJECT" | "NEEDS_INFO";
export type AiFieldStatus = "OK" | "WARNING" | "ERROR";
export type OnboardingStepStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export interface AiFieldAnalysisItem {
  field: string;
  status: AiFieldStatus;
  reason: string;
}

export interface AiOnboardingReviewResponse {
  entityId: string;
  entityType: "ISSUER_APPLICATION" | "INVESTOR_ACCOUNT";
  recommendation: AiRecommendationType;
  confidence: number;
  fieldAnalysis: AiFieldAnalysisItem[];
  redFlags: string[];
  issuerSuggestions: string[];
  adminSuggestions: string[];
  summary: string;
}

export interface AiStepReviewResponse {
  stepId: string;
  stepName: string;
  recommendedStatus: OnboardingStepStatus;
  completionRequirements: string[];
  issuerGuidance: string;
  adminGuidance: string;
  confidence: number;
}

// ===== API RESPONSE =====
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
  errors?: Record<string, string[]>;
}
