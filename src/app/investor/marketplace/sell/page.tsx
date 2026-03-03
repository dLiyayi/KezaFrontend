"use client";

import { useState } from "react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useMyListings, useCreateListing, useCancelListing } from "@/lib/hooks/useMarketplace";
import { useMyInvestments } from "@/lib/hooks/useInvestments";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowLeft, Plus, Loader2, X } from "lucide-react";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-800",
  SOLD: "bg-blue-100 text-blue-800",
  CANCELLED: "bg-gray-100 text-gray-600",
  EXPIRED: "bg-yellow-100 text-yellow-800",
};

export default function SellSharesPage() {
  const { data: myListings, isLoading: listingsLoading } = useMyListings();
  const { data: investments } = useMyInvestments(0, 100);
  const createListing = useCreateListing();
  const cancelListing = useCancelListing();

  const [campaignId, setCampaignId] = useState("");
  const [shares, setShares] = useState("");
  const [pricePerShare, setPricePerShare] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!campaignId) newErrors.campaignId = "Please select an investment";
    if (!shares || Number(shares) <= 0)
      newErrors.shares = "Enter a valid number of shares";
    if (!pricePerShare || Number(pricePerShare) <= 0)
      newErrors.pricePerShare = "Enter a valid price";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    createListing.mutate(
      {
        investmentId: campaignId,
        sharesListed: Number(shares),
        pricePerShare: Number(pricePerShare),
        companyConsent: true,
      },
      {
        onSuccess: () => {
          setCampaignId("");
          setShares("");
          setPricePerShare("");
        },
      }
    );
  };

  const totalPrice =
    Number(shares) > 0 && Number(pricePerShare) > 0
      ? Number(shares) * Number(pricePerShare)
      : 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/investor/marketplace">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sell Shares</h1>
          <p className="text-muted-foreground">
            List your shares for sale on the secondary marketplace
          </p>
        </div>
      </div>

      {/* Create Listing Form */}
      <Card>
        <CardHeader>
          <CardTitle>Create New Listing</CardTitle>
          <CardDescription>
            Select the investment you want to sell and set your price.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Investment</Label>
              <Select value={campaignId} onValueChange={setCampaignId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an investment to sell" />
                </SelectTrigger>
                <SelectContent>
                  {investments?.content?.map((inv) => (
                    <SelectItem key={inv.id} value={inv.campaignId}>
                      {inv.campaignName} ({inv.shares} shares @{" "}
                      {formatCurrency(inv.sharePrice)})
                    </SelectItem>
                  )) ?? (
                    <SelectItem value="" disabled>
                      No investments found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {errors.campaignId && (
                <p className="text-xs text-red-500">{errors.campaignId}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="shares">Number of Shares</Label>
                <Input
                  id="shares"
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  placeholder="e.g. 100"
                  min={1}
                />
                {errors.shares && (
                  <p className="text-xs text-red-500">{errors.shares}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pricePerShare">Price per Share (KES)</Label>
                <Input
                  id="pricePerShare"
                  type="number"
                  value={pricePerShare}
                  onChange={(e) => setPricePerShare(e.target.value)}
                  placeholder="e.g. 150"
                  min={1}
                  step="0.01"
                />
                {errors.pricePerShare && (
                  <p className="text-xs text-red-500">{errors.pricePerShare}</p>
                )}
              </div>
            </div>

            {totalPrice > 0 && (
              <div className="rounded-lg bg-gray-50 p-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Total Listing Value
                </span>
                <span className="text-lg font-bold text-[#2E7D32]">
                  {formatCurrency(totalPrice)}
                </span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-[#2E7D32] hover:bg-[#1B5E20]"
              disabled={createListing.isPending}
            >
              {createListing.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Create Listing
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* My Listings */}
      <Card>
        <CardHeader>
          <CardTitle>My Listings</CardTitle>
          <CardDescription>
            Manage your active and past marketplace listings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {listingsLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : !myListings?.length ? (
            <p className="text-center text-muted-foreground py-8">
              You don&apos;t have any listings yet.
            </p>
          ) : (
            <div className="space-y-3">
              {myListings.map((listing) => (
                <div
                  key={listing.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-sm">
                      {listing.companyName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {listing.sharesListed} shares @{" "}
                      {formatCurrency(listing.pricePerShare)} ={" "}
                      {formatCurrency(listing.totalPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Listed {formatDate(listing.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={STATUS_COLORS[listing.status] ?? ""}>
                      {listing.status}
                    </Badge>
                    {listing.status === "ACTIVE" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => cancelListing.mutate(listing.id)}
                        disabled={cancelListing.isPending}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
