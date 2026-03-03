"use client";
import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Campaign } from "@/lib/types";
import { formatCurrency, getDaysRemaining, getFundingPercentage } from "@/lib/utils";
import { Clock, Users, TrendingUp } from "lucide-react";

interface CampaignCardProps {
  campaign: Campaign;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const fundingPercent = getFundingPercentage(campaign.raisedAmount, campaign.targetAmount);
  const daysLeft = getDaysRemaining(campaign.endDate);

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {/* Cover Image */}
      <div className="relative h-48 bg-gradient-to-br from-keza-green-100 to-keza-green-50">
        {campaign.coverImageUrl ? (
          <img src={campaign.coverImageUrl} alt={campaign.companyName} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-4xl font-bold text-keza-green-300">{campaign.companyName.charAt(0)}</div>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="secondary" className="bg-white/90 text-xs">{campaign.industry.replace("_", " ")}</Badge>
          {campaign.aiRiskScore !== undefined && (
            <Badge
              className={
                campaign.aiRiskScore <= 3
                  ? "bg-green-500 text-white"
                  : campaign.aiRiskScore <= 6
                  ? "bg-yellow-500 text-white"
                  : "bg-red-500 text-white"
              }
            >
              Risk: {campaign.aiRiskScore}/10
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-4 space-y-3">
        {/* Company Info */}
        <div className="flex items-center gap-2">
          {campaign.logoUrl ? (
            <img src={campaign.logoUrl} alt={`${campaign.companyName} logo`} className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-keza-green-100 text-keza-green-800 text-sm font-bold">
              {campaign.companyName.charAt(0)}
            </div>
          )}
          <div>
            <h3 className="font-semibold text-sm line-clamp-1">{campaign.companyName}</h3>
            <p className="text-xs text-muted-foreground">{campaign.offeringType.replace("_", " ")}</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">{campaign.tagline}</p>

        {/* Funding Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-keza-green-800">{formatCurrency(campaign.raisedAmount)}</span>
            <span className="text-muted-foreground">of {formatCurrency(campaign.targetAmount)}</span>
          </div>
          <Progress value={fundingPercent} className="h-2" />
          <p className="text-xs text-muted-foreground">{fundingPercent.toFixed(0)}% funded</p>
        </div>

        {/* Stats */}
        <div className="flex justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            <span>{campaign.investorCount} investors</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{daysLeft} days left</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <span>Min {formatCurrency(campaign.minInvestment)}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button asChild className="w-full bg-keza-green-800 hover:bg-keza-green-700">
          <Link href={`/campaigns/${campaign.id}`}>View Campaign</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
