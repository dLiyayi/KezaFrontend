"use client";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AiRecommendation } from "@/lib/types";
import { Sparkles, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AiRecommendationCardProps {
  recommendation: AiRecommendation;
  onDismiss?: (id: string) => void;
}

export function AiRecommendationCard({ recommendation, onDismiss }: AiRecommendationCardProps) {
  const riskConfig = {
    LOW: { color: "text-green-600 bg-green-50", icon: CheckCircle, label: "Low Risk" },
    MEDIUM: { color: "text-yellow-600 bg-yellow-50", icon: AlertTriangle, label: "Medium Risk" },
    HIGH: { color: "text-red-600 bg-red-50", icon: AlertTriangle, label: "High Risk" },
  };

  const risk = riskConfig[recommendation.riskLevel];
  const RiskIcon = risk.icon;

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-keza-green-100">
              <Sparkles className="h-4 w-4 text-keza-green-800" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">{recommendation.companyName}</h4>
              <p className="text-xs text-muted-foreground">{recommendation.campaignName}</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {recommendation.confidenceScore}% match
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">{recommendation.reasoning}</p>

        <div className="flex items-center justify-between">
          <div className={cn("flex items-center gap-1 text-xs px-2 py-1 rounded-full", risk.color)}>
            <RiskIcon className="h-3 w-3" />
            {risk.label}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3" />
            {recommendation.matchScore}% match score
          </div>
        </div>

        <div className="flex gap-2">
          <Button asChild size="sm" className="flex-1 bg-keza-green-800 hover:bg-keza-green-700">
            <Link href={`/campaigns/${recommendation.campaignId}`}>View Campaign</Link>
          </Button>
          {onDismiss && (
            <Button variant="outline" size="sm" onClick={() => onDismiss(recommendation.id)}>
              Dismiss
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
