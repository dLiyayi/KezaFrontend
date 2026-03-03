"use client";
import { useState } from "react";
import { useCampaigns } from "@/lib/hooks/useCampaigns";
import { CampaignGrid } from "@/components/campaigns/CampaignGrid";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal } from "lucide-react";
import { CampaignFilters, IndustryType, CampaignType } from "@/lib/types";

const industries: { value: IndustryType; label: string }[] = [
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

const campaignTypes: { value: CampaignType; label: string }[] = [
  { value: "EQUITY", label: "Equity" },
  { value: "CONVERTIBLE_NOTE", label: "Convertible Note" },
  { value: "REVENUE_SHARE", label: "Revenue Share" },
  { value: "SAFE", label: "SAFE" },
];

export default function CampaignsPage() {
  const [filters, setFilters] = useState<CampaignFilters>({
    page: 0,
    size: 12,
    status: "LIVE",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading } = useCampaigns(filters);

  const handleSearch = () => {
    setFilters((prev) => ({ ...prev, keyword: searchTerm, page: 0 }));
  };

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Investment Opportunities</h1>
        <p className="text-muted-foreground mt-2">
          Discover AI-vetted companies raising capital across East Africa
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search campaigns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-10"
          />
        </div>
        <Select
          value={filters.industry || ""}
          onValueChange={(value) =>
            setFilters((prev) => ({
              ...prev,
              industry: (value || undefined) as IndustryType | undefined,
              page: 0,
            }))
          }
        >
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Industry" />
          </SelectTrigger>
          <SelectContent>
            {industries.map((ind) => (
              <SelectItem key={ind.value} value={ind.value}>{ind.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.offeringType || ""}
          onValueChange={(value) =>
            setFilters((prev) => ({
              ...prev,
              offeringType: (value || undefined) as CampaignType | undefined,
              page: 0,
            }))
          }
        >
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            {campaignTypes.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.sortBy || ""}
          onValueChange={(value) =>
            setFilters((prev) => ({ ...prev, sortBy: value, page: 0 }))
          }
        >
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="amountRaised">Most Funded</SelectItem>
            <SelectItem value="investorCount">Most Investors</SelectItem>
            <SelectItem value="createdAt">Newest</SelectItem>
            <SelectItem value="endDate">Ending Soon</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={() => {
            setFilters({ page: 0, size: 12, status: "LIVE" });
            setSearchTerm("");
          }}
        >
          <SlidersHorizontal className="h-4 w-4 mr-2" />
          Reset
        </Button>
      </div>

      {/* Campaign Grid */}
      <CampaignGrid campaigns={data?.content || []} isLoading={isLoading} />

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            disabled={data.page === 0}
            onClick={() => setFilters((prev) => ({ ...prev, page: (prev.page || 0) - 1 }))}
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            Page {data.page + 1} of {data.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={data.last}
            onClick={() => setFilters((prev) => ({ ...prev, page: (prev.page || 0) + 1 }))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
