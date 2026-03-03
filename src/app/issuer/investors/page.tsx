"use client";
import { useState } from "react";
import {
  Users,
  Send,
  MessageSquare,
  Search,
  DollarSign,
  Calendar,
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
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMyCampaigns, useCampaignUpdates, useCreateCampaignUpdate } from "@/lib/hooks/useCampaigns";
import { useCampaignInvestments } from "@/lib/hooks/useInvestments";
import { campaignsApi } from "@/lib/api/campaigns";
import { CampaignQuestion } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Loader2 } from "lucide-react";

// Mock investor data since there is no dedicated API for issuer-side investor listing
interface InvestorRecord {
  id: string;
  name: string;
  email: string;
  amount: number;
  campaignName: string;
  date: string;
  status: "COMPLETED" | "PENDING" | "PROCESSING";
}

const mockInvestors: InvestorRecord[] = [
  { id: "1", name: "John Kamau", email: "john@example.com", amount: 50000, campaignName: "Solar Energy Fund", date: "2025-12-15", status: "COMPLETED" },
  { id: "2", name: "Mary Wanjiku", email: "mary@example.com", amount: 100000, campaignName: "Solar Energy Fund", date: "2025-12-14", status: "COMPLETED" },
  { id: "3", name: "Peter Ochieng", email: "peter@example.com", amount: 25000, campaignName: "AgriTech Series A", date: "2025-12-13", status: "PENDING" },
  { id: "4", name: "Grace Muthoni", email: "grace@example.com", amount: 75000, campaignName: "AgriTech Series A", date: "2025-12-12", status: "COMPLETED" },
  { id: "5", name: "David Kipchoge", email: "david@example.com", amount: 200000, campaignName: "Solar Energy Fund", date: "2025-12-11", status: "PROCESSING" },
];

const statusColors: Record<string, string> = {
  COMPLETED: "bg-green-100 text-green-800",
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
};

export default function InvestorRelationsPage() {
  const { data: campaigns, isLoading } = useMyCampaigns();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCampaignFilter, setSelectedCampaignFilter] = useState("ALL");

  // Update form state
  const [updateCampaign, setUpdateCampaign] = useState("");
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateContent, setUpdateContent] = useState("");

  // Q&A state
  const [qaCampaign, setQaCampaign] = useState("");
  const [questions, setQuestions] = useState<CampaignQuestion[]>([]);
  const [questionsLoaded, setQuestionsLoaded] = useState(false);
  const [qaResponse, setQaResponse] = useState<Record<string, string>>({});
  const [answeringId, setAnsweringId] = useState<string | null>(null);

  // Real API: campaign investments for selected campaign
  const firstCampaignId = campaigns?.[0]?.id ?? "";
  const investmentCampaignId = selectedCampaignFilter !== "ALL"
    ? campaigns?.find((c) => c.title === selectedCampaignFilter)?.id ?? firstCampaignId
    : firstCampaignId;
  const { data: investmentsData } = useCampaignInvestments(investmentCampaignId);
  const createUpdateMutation = useCreateCampaignUpdate();

  const totalInvested = investmentsData?.content?.reduce((sum, i) => sum + i.amount, 0) ?? 0;

  const loadQuestions = async (campaignId: string) => {
    if (!campaignId) return;
    try {
      const data = await campaignsApi.getQuestions(campaignId);
      setQuestions(data);
    } catch { /* ignore */ }
    setQuestionsLoaded(true);
  };

  const handleAnswerQuestion = async (campaignId: string, questionId: string) => {
    const answer = qaResponse[questionId];
    if (!answer?.trim()) return;
    setAnsweringId(questionId);
    try {
      const updated = await campaignsApi.answerQuestion(campaignId, questionId, answer.trim());
      setQuestions((prev) => prev.map((q) => (q.id === questionId ? updated : q)));
      setQaResponse((prev) => ({ ...prev, [questionId]: "" }));
    } catch { /* ignore */ }
    setAnsweringId(null);
  };

  const handlePostUpdate = () => {
    if (!updateCampaign || !updateTitle.trim() || !updateContent.trim()) return;
    createUpdateMutation.mutate(
      { campaignId: updateCampaign, data: { title: updateTitle, content: updateContent } },
      {
        onSuccess: () => {
          setUpdateTitle("");
          setUpdateContent("");
          setUpdateCampaign("");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Investor Relations</h1>
        <p className="text-muted-foreground">
          Manage your investor communications and track investment activity.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Investors
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockInvestors.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Invested
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalInvested)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Campaigns
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns?.filter((c) => c.status === "LIVE").length ?? 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="investors">
        <TabsList>
          <TabsTrigger value="investors">Investors</TabsTrigger>
          <TabsTrigger value="updates">Post Update</TabsTrigger>
          <TabsTrigger value="qa">Q&A Management</TabsTrigger>
        </TabsList>

        {/* Investors Tab */}
        <TabsContent value="investors" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search investors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedCampaignFilter} onValueChange={setSelectedCampaignFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by campaign" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Campaigns</SelectItem>
                {campaigns?.map((c) => (
                  <SelectItem key={c.id} value={c.title}>
                    {c.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Investor Name</TableHead>
                    <TableHead className="hidden sm:table-cell">Campaign</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(investmentsData?.content ?? []).length > 0 ? (
                    (investmentsData?.content ?? []).map((inv) => (
                      <TableRow key={inv.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{inv.investorId}</p>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-muted-foreground">
                          {inv.campaignName ?? "-"}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(inv.amount)}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground">
                          {formatDate(inv.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="secondary" className={statusColors[inv.status] ?? ""}>
                            {inv.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No investors found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Post Update Tab */}
        <TabsContent value="updates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Post an Update</CardTitle>
              <CardDescription>
                Share important updates with your investors. All investors in the selected campaign will be notified.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Campaign *</Label>
                <Select value={updateCampaign} onValueChange={setUpdateCampaign}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a campaign" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoading ? (
                      <SelectItem value="loading" disabled>
                        Loading campaigns...
                      </SelectItem>
                    ) : (
                      campaigns?.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.title}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="updateTitle">Update Title *</Label>
                <Input
                  id="updateTitle"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  placeholder="e.g. Q4 2025 Progress Report"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="updateContent">Content *</Label>
                <Textarea
                  id="updateContent"
                  value={updateContent}
                  onChange={(e) => setUpdateContent(e.target.value)}
                  placeholder="Write your update here. Share milestones, progress, financial updates, or upcoming plans..."
                  rows={8}
                />
              </div>
              {createUpdateMutation.isSuccess && (
                <p className="text-sm text-green-600">Update posted successfully!</p>
              )}
              <Button
                onClick={handlePostUpdate}
                className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                disabled={!updateCampaign || !updateTitle.trim() || !updateContent.trim() || createUpdateMutation.isPending}
              >
                {createUpdateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Post Update
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Q&A Management Tab */}
        <TabsContent value="qa" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Investor Questions
              </CardTitle>
              <CardDescription>
                Select a campaign to review and respond to investor questions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={qaCampaign} onValueChange={(v) => { setQaCampaign(v); setQuestionsLoaded(false); loadQuestions(v); }}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Select campaign" />
                </SelectTrigger>
                <SelectContent>
                  {campaigns?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {!qaCampaign && (
                <p className="text-sm text-muted-foreground text-center py-8">Select a campaign to view questions.</p>
              )}

              {qaCampaign && questionsLoaded && questions.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No questions for this campaign.</p>
              )}

              <div className="space-y-4">
                {questions.map((q) => (
                  <div key={q.id} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium">{q.question}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Asked by {q.userName} - {formatDate(q.createdAt)}
                        </p>
                      </div>
                      <Badge variant="secondary" className={q.answer ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                        {q.answer ? "Answered" : "Pending"}
                      </Badge>
                    </div>
                    {q.answer ? (
                      <div className="rounded-lg bg-gray-50 p-3">
                        <p className="text-sm text-muted-foreground">{q.answer}</p>
                        {q.answeredAt && <p className="text-xs text-muted-foreground mt-2">Answered on {formatDate(q.answeredAt)}</p>}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Textarea
                          placeholder="Type your response..."
                          value={qaResponse[q.id] ?? ""}
                          onChange={(e) => setQaResponse((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          rows={3}
                        />
                        <Button
                          size="sm"
                          className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                          onClick={() => handleAnswerQuestion(qaCampaign, q.id)}
                          disabled={answeringId === q.id || !qaResponse[q.id]?.trim()}
                        >
                          {answeringId === q.id ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Send className="mr-2 h-3 w-3" />}
                          Submit Response
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
