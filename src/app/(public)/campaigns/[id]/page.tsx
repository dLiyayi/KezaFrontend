"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useCampaign } from "@/lib/hooks/useCampaigns";
import { useRegisterInterest } from "@/lib/hooks/useCampaignInterest";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageLoader } from "@/components/shared/LoadingSpinner";
import { AiCampaignInsights } from "@/components/campaigns/AiCampaignInsights";
import { campaignsApi } from "@/lib/api/campaigns";
import { CampaignQuestion } from "@/lib/types";
import { cn, formatCurrency, formatDate, getDaysRemaining, getFundingPercentage } from "@/lib/utils";
import { useIsWatchlisted, useAddToWatchlist, useRemoveFromWatchlist } from "@/lib/hooks/useWatchlist";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  Calendar,
  FileText,
  ExternalLink,
  Heart,
  MessageSquare,
  Send,
  Loader2,
  User,
  Bell,
} from "lucide-react";

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: campaign, isLoading, error } = useCampaign(id);
  const { isAuthenticated } = useAuthStore();
  const { data: isWatchlisted } = useIsWatchlisted(id);
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  const [questions, setQuestions] = useState<CampaignQuestion[]>([]);
  const [questionsLoaded, setQuestionsLoaded] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [interestAmount, setInterestAmount] = useState("");
  const [interestRegistered, setInterestRegistered] = useState(false);
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [interestError, setInterestError] = useState<string | null>(null);
  const registerInterest = useRegisterInterest();

  const loadQuestions = async () => {
    if (questionsLoaded) return;
    try {
      const data = await campaignsApi.getQuestions(id);
      setQuestions(data);
    } catch {
      // silently fail
    } finally {
      setQuestionsLoaded(true);
    }
  };

  const handlePostQuestion = async () => {
    if (!newQuestion.trim()) return;
    setSubmittingQuestion(true);
    setQuestionError(null);
    try {
      const q = await campaignsApi.postQuestion(id, newQuestion.trim());
      setQuestions((prev) => [q, ...prev]);
      setNewQuestion("");
    } catch (err) {
      setQuestionError(
        err instanceof Error ? err.message : "Failed to post question. Please try again."
      );
    } finally {
      setSubmittingQuestion(false);
    }
  };

  if (isLoading) return <PageLoader />;
  if (error || !campaign) {
    return (
      <div className="container py-16 text-center">
        <h2 className="text-2xl font-bold">Campaign not found</h2>
        <p className="text-muted-foreground mt-2">This campaign may have been removed or is not available.</p>
        <Button asChild className="mt-4"><Link href="/campaigns">Browse Campaigns</Link></Button>
      </div>
    );
  }

  const fundingPercent = getFundingPercentage(campaign.raisedAmount, campaign.targetAmount);
  const daysLeft = getDaysRemaining(campaign.endDate);

  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {campaign.logoUrl ? (
                <img src={campaign.logoUrl} alt={`${campaign.companyName} logo`} className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-keza-green-100 text-keza-green-800 font-bold text-lg">
                  {campaign.companyName.charAt(0)}
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold">{campaign.companyName}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">{campaign.industry?.replace("_", " ") ?? "N/A"}</Badge>
                  <StatusBadge status={campaign.status} />
                  <Badge variant="outline">{campaign.offeringType?.replace("_", " ") ?? "N/A"}</Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground flex-1">{campaign.tagline}</p>
              {isAuthenticated && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() =>
                    isWatchlisted
                      ? removeFromWatchlist.mutate(id)
                      : addToWatchlist.mutate(id)
                  }
                  disabled={addToWatchlist.isPending || removeFromWatchlist.isPending}
                >
                  <Heart
                    className={cn(
                      "h-5 w-5 transition-colors",
                      isWatchlisted
                        ? "fill-red-500 text-red-500"
                        : "text-gray-400"
                    )}
                  />
                </Button>
              )}
            </div>
          </div>

          {/* AI Insights Card */}
          <AiCampaignInsights campaignId={id} />

          {/* Cover Image */}
          {campaign.coverImageUrl && (
            <div className="rounded-lg overflow-hidden h-64 md:h-80">
              <img src={campaign.coverImageUrl} alt={`${campaign.companyName} cover`} className="h-full w-full object-cover" />
            </div>
          )}

          {/* Tabs */}
          <Tabs defaultValue="story" className="space-y-4">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="story">Story</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
              <TabsTrigger value="financials">Financials</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="updates">Updates</TabsTrigger>
              <TabsTrigger value="qna" onClick={loadQuestions}>Q&A</TabsTrigger>
            </TabsList>

            <TabsContent value="story" className="space-y-4">
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: campaign.description }} />
            </TabsContent>

            <TabsContent value="team" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(campaign.teamMembers || []).map((member) => (
                  <Card key={member.id}>
                    <CardContent className="flex items-start gap-4 p-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-keza-green-100 text-keza-green-800 font-bold shrink-0">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-semibold">{member.name}</h4>
                        <p className="text-sm text-muted-foreground">{member.title}</p>
                        <p className="text-sm mt-1">{member.bio}</p>
                        {member.linkedinUrl && (
                          <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary flex items-center gap-1 mt-1">
                            LinkedIn <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="financials" className="space-y-4">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Valuation</p>
                      <p className="text-lg font-semibold">{formatCurrency(campaign.valuation)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Share Price</p>
                      <p className="text-lg font-semibold">{formatCurrency(campaign.sharePrice)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Shares</p>
                      <p className="text-lg font-semibold">{campaign.totalShares.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Min. Investment</p>
                      <p className="text-lg font-semibold">{formatCurrency(campaign.minInvestment)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="space-y-4">
              {campaign.media.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No documents available</p>
              ) : (
                <div className="space-y-2">
                  {campaign.media.map((doc) => (
                    <Card key={doc.id}>
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-sm">{doc.fileName}</p>
                            <p className="text-xs text-muted-foreground">{doc.mediaType} &bull; {formatDate(doc.uploadedAt)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="updates" className="space-y-4">
              {(campaign.updates?.length ?? 0) === 0 ? (
                <p className="text-muted-foreground text-center py-8">No updates yet</p>
              ) : (
                campaign.updates?.map((update) => (
                  <Card key={update.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base">{update.title}</CardTitle>
                        <span className="text-xs text-muted-foreground">{formatDate(update.createdAt)}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{update.content}</p>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            {/* Q&A Tab */}
            <TabsContent value="qna" className="space-y-4">
              {/* Ask a Question */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <Textarea
                      placeholder="Ask a question about this campaign..."
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      rows={2}
                      className="flex-1"
                    />
                    <Button
                      className="bg-[#2E7D32] hover:bg-[#1B5E20] self-end"
                      onClick={handlePostQuestion}
                      disabled={submittingQuestion || !newQuestion.trim()}
                    >
                      {submittingQuestion ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {questionError && (
                    <p className="text-sm text-red-600 mt-2">{questionError}</p>
                  )}
                </CardContent>
              </Card>

              {/* Questions List */}
              {questions.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">No questions yet. Be the first to ask!</p>
                </div>
              ) : (
                questions.map((q) => (
                  <Card key={q.id}>
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100">
                          <User className="h-4 w-4 text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{q.userName}</span>
                            <span className="text-xs text-muted-foreground">{formatDate(q.createdAt)}</span>
                          </div>
                          <p className="text-sm mt-1">{q.question}</p>
                        </div>
                      </div>
                      {q.answer && (
                        <>
                          <Separator />
                          <div className="flex items-start gap-3 pl-11">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-[#2E7D32]">
                                  {q.answeredBy ?? "Issuer"}
                                </span>
                                {q.answeredAt && (
                                  <span className="text-xs text-muted-foreground">
                                    {formatDate(q.answeredAt)}
                                  </span>
                                )}
                              </div>
                              <p className="text-sm mt-1">{q.answer}</p>
                            </div>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar - Investment Card */}
        <div className="space-y-4">
          <Card className="sticky top-20">
            <CardContent className="p-6 space-y-6">
              {/* Funding Progress */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-2xl font-bold text-keza-green-800">{formatCurrency(campaign.raisedAmount)}</span>
                </div>
                <p className="text-sm text-muted-foreground">raised of {formatCurrency(campaign.targetAmount)} goal</p>
                <Progress value={fundingPercent} className="h-3" />
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-lg font-semibold">{fundingPercent.toFixed(0)}%</p>
                  <p className="text-xs text-muted-foreground">Funded</p>
                </div>
                <div>
                  <p className="text-lg font-semibold">{campaign.investorCount}</p>
                  <p className="text-xs text-muted-foreground">Investors</p>
                </div>
                <div>
                  <p className="text-lg font-semibold">{daysLeft}</p>
                  <p className="text-xs text-muted-foreground">Days Left</p>
                </div>
              </div>

              <Separator />

              {/* Key Info */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Min. Investment</span>
                  <span className="font-medium">{formatCurrency(campaign.minInvestment)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Share Price</span>
                  <span className="font-medium">{formatCurrency(campaign.sharePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valuation</span>
                  <span className="font-medium">{formatCurrency(campaign.valuation)}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>Closes {formatDate(campaign.endDate)}</span>
                </div>
              </div>

              {/* Invest Button */}
              {campaign.status === "LIVE" && (
                <Button asChild size="lg" className="w-full bg-keza-green-800 hover:bg-keza-green-700 text-lg">
                  <Link href={`/investor/invest/${campaign.id}`}>Invest Now</Link>
                </Button>
              )}

              {/* Register Interest for non-LIVE campaigns */}
              {campaign.status !== "LIVE" && isAuthenticated && !interestRegistered && (
                <div className="space-y-3">
                  <Separator />
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#2E7D32]" />
                    Register Your Interest
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Get notified when this campaign goes live.
                  </p>
                  <Input
                    type="number"
                    placeholder="Intended amount (optional)"
                    value={interestAmount}
                    onChange={(e) => setInterestAmount(e.target.value)}
                    min={0}
                  />
                  <Button
                    className="w-full bg-[#2E7D32] hover:bg-[#1B5E20]"
                    onClick={() => {
                      setInterestError(null);
                      registerInterest.mutate(
                        { campaignId: id, data: { intendedAmount: Number(interestAmount) || 0 } },
                        {
                          onSuccess: () => setInterestRegistered(true),
                          onError: (err) => {
                            setInterestError(
                              err instanceof Error ? err.message : "Failed to register interest. Please try again."
                            );
                          },
                        }
                      );
                    }}
                    disabled={registerInterest.isPending}
                  >
                    {registerInterest.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Bell className="mr-2 h-4 w-4" />
                    )}
                    Register Interest
                  </Button>
                  {interestError && (
                    <p className="text-sm text-red-600">{interestError}</p>
                  )}
                </div>
              )}

              {interestRegistered && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                  <p className="text-sm text-green-800 font-medium">Interest registered!</p>
                  <p className="text-xs text-green-700 mt-1">We will notify you when this campaign goes live.</p>
                </div>
              )}

              <p className="text-xs text-muted-foreground text-center">
                Investing involves risk. You may lose some or all of your investment.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
