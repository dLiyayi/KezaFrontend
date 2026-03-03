import { z } from "zod";

export const campaignBasicInfoSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  title: z.string().min(10, "Title must be at least 10 characters"),
  description: z.string().min(100, "Description must be at least 100 characters"),
  shortDescription: z.string().min(20).max(200, "Short description must be 20-200 characters"),
  industry: z.string().min(1, "Industry is required"),
  campaignType: z.enum(["EQUITY", "CONVERTIBLE_NOTE", "REVENUE_SHARE", "SAFE"]),
});

export const campaignPricingSchema = z.object({
  fundingGoal: z.number().min(100000, "Minimum funding goal is KES 100,000"),
  minimumInvestment: z.number().min(1000, "Minimum investment is KES 1,000"),
  maximumInvestment: z.number().optional(),
  sharePrice: z.number().min(1, "Share price is required"),
  totalShares: z.number().min(1, "Total shares is required"),
  valuation: z.number().min(1, "Valuation is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
});

export const campaignTeamMemberSchema = z.object({
  name: z.string().min(2, "Name is required"),
  title: z.string().min(2, "Title is required"),
  bio: z.string().min(20, "Bio must be at least 20 characters"),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
});

export type CampaignBasicInfoData = z.infer<typeof campaignBasicInfoSchema>;
export type CampaignPricingData = z.infer<typeof campaignPricingSchema>;
export type CampaignTeamMemberData = z.infer<typeof campaignTeamMemberSchema>;
