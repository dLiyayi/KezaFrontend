"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { aiApi } from "@/lib/api/ai";
import { CampaignOptimizationResponse } from "@/lib/types";
import { Sparkles, TrendingUp, Shield, AlertTriangle, Loader2 } from "lucide-react";

interface CampaignInsightsData {
  summary: string;
  highlights: string[];
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  riskScore: number;
  aiConfidence: number;
}

const RISK_COLORS = {
  LOW: "bg-green-100 text-green-800",
  MEDIUM: "bg-yellow-100 text-yellow-800",
  HIGH: "bg-red-100 text-red-800",
};

function mapToInsights(data: CampaignOptimizationResponse): CampaignInsightsData {
  const probability = data.successProbability ?? 50;
  const riskLevel: "LOW" | "MEDIUM" | "HIGH" =
    probability >= 70 ? "LOW" : probability >= 40 ? "MEDIUM" : "HIGH";

  return {
    summary: data.overallAssessment ?? "AI analysis complete.",
    highlights: [
      ...(data.contentAnalysis?.strengths ?? []),
      ...(data.suggestions?.slice(0, 2).map((s) => s.title) ?? []),
    ],
    riskLevel,
    riskScore: 100 - probability,
    aiConfidence: Math.min(probability + 10, 99),
  };
}

export function AiCampaignInsights({ campaignId }: { campaignId: string }) {
  const [insights, setInsights] = useState<CampaignInsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    aiApi
      .getCampaignInsights(campaignId)
      .then((data) => {
        if (!cancelled) setInsights(mapToInsights(data));
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [campaignId]);

  if (error) return null;

  if (loading) {
    return (
      <Card className="border-[#2E7D32]/20 bg-[#2E7D32]/5">
        <CardContent className="py-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading AI insights...
        </CardContent>
      </Card>
    );
  }

  if (!insights) return null;

  return (
    <Card className="border-[#2E7D32]/20 bg-[#2E7D32]/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2E7D32]" />
            AI Insights
          </CardTitle>
          <Badge variant="outline" className="text-xs gap-1">
            <Shield className="h-3 w-3" />
            {insights.aiConfidence}% confidence
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{insights.summary}</p>

        <Separator />

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Risk Assessment</span>
          <Badge className={RISK_COLORS[insights.riskLevel]}>
            {insights.riskLevel === "HIGH" && (
              <AlertTriangle className="mr-1 h-3 w-3" />
            )}
            {insights.riskLevel} Risk
          </Badge>
          <span className="text-xs text-muted-foreground ml-auto">
            Score: {insights.riskScore}/100
          </span>
        </div>

        {insights.highlights.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-[#2E7D32]" />
              Key Highlights
            </p>
            <ul className="space-y-1">
              {insights.highlights.map((highlight, idx) => (
                <li
                  key={idx}
                  className="text-sm text-muted-foreground flex items-start gap-2"
                >
                  <span className="text-[#2E7D32] mt-1 shrink-0">&#8226;</span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="text-xs text-muted-foreground italic">
          AI-generated analysis. For informational purposes only.
        </p>
      </CardContent>
    </Card>
  );
}
