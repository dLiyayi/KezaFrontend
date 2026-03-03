"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { aiApi } from "@/lib/api/ai";
import { CampaignOptimizationResponse } from "@/lib/types";
import { Sparkles, Lightbulb, Target, Loader2 } from "lucide-react";

interface OptimizationResult {
  contentScore: number;
  pricingScore: number;
  successProbability: number;
  suggestions: string[];
  strengths: string[];
}

interface AiOptimizerPanelProps {
  campaignData: {
    companyName?: string;
    title?: string;
    description?: string;
    industry?: string;
    targetAmount?: number;
    sharePrice?: number;
  };
  campaignId?: string;
}

function mapOptimizationResponse(data: CampaignOptimizationResponse): OptimizationResult {
  return {
    contentScore: Math.round(
      ((data.contentAnalysis?.descriptionScore ?? 0) +
        (data.contentAnalysis?.pitchScore ?? 0) +
        (data.contentAnalysis?.financialsScore ?? 0)) / 3
    ),
    pricingScore: data.pricingAnalysis ? 70 : 0,
    successProbability: data.successProbability ?? 0,
    suggestions: [
      ...(data.suggestions?.map((s) => s.description) ?? []),
      ...(data.contentAnalysis?.improvements ?? []),
    ],
    strengths: data.contentAnalysis?.strengths ?? [],
  };
}

export function AiOptimizerPanel({ campaignData, campaignId }: AiOptimizerPanelProps) {
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const hasMinimumData =
    !!campaignData.companyName?.trim() && !!campaignData.title?.trim();

  const analyze = useCallback(async () => {
    if (!hasMinimumData) return;
    setLoading(true);
    setError(false);
    try {
      if (campaignId) {
        const data = await aiApi.analyzeCampaign(campaignId);
        setResult(mapOptimizationResponse(data));
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [campaignId, hasMinimumData]);

  useEffect(() => {
    if (!campaignId) return;
    const timer = setTimeout(() => {
      analyze();
    }, 1500);
    return () => clearTimeout(timer);
  }, [analyze, campaignId]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "[&>div]:bg-green-500";
    if (score >= 50) return "[&>div]:bg-yellow-500";
    return "[&>div]:bg-red-500";
  };

  return (
    <Card className="border-[#2E7D32]/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#2E7D32]" />
          AI Campaign Optimizer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasMinimumData ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Start filling in your campaign details to receive AI optimization
            suggestions.
          </p>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing your campaign...
          </div>
        ) : error ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Unable to analyze campaign. Suggestions will appear as you add more
            details.
          </p>
        ) : result ? (
          <>
            {/* Scores */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Content Score</span>
                  <span className={`font-semibold ${getScoreColor(result.contentScore)}`}>
                    {result.contentScore}/100
                  </span>
                </div>
                <Progress
                  value={result.contentScore}
                  className={`h-1.5 ${getProgressColor(result.contentScore)}`}
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Pricing Score</span>
                  <span className={`font-semibold ${getScoreColor(result.pricingScore)}`}>
                    {result.pricingScore}/100
                  </span>
                </div>
                <Progress
                  value={result.pricingScore}
                  className={`h-1.5 ${getProgressColor(result.pricingScore)}`}
                />
              </div>
            </div>

            <div className="rounded-lg bg-[#2E7D32]/5 p-3 text-center">
              <p className="text-xs text-muted-foreground">
                Success Probability
              </p>
              <p className="text-2xl font-bold text-[#2E7D32]">
                {result.successProbability}%
              </p>
            </div>

            <Separator />

            {/* Suggestions */}
            {result.suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium flex items-center gap-1">
                  <Lightbulb className="h-3 w-3 text-yellow-500" />
                  Suggestions
                </p>
                <ul className="space-y-1.5">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <span className="text-yellow-500 mt-0.5 shrink-0">&#9679;</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Strengths */}
            {result.strengths.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium flex items-center gap-1">
                  <Target className="h-3 w-3 text-[#2E7D32]" />
                  Strengths
                </p>
                <ul className="space-y-1.5">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <span className="text-[#2E7D32] mt-0.5 shrink-0">&#10003;</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-[10px] text-muted-foreground italic">
              AI-generated suggestions. Results may vary.
            </p>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
