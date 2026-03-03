"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useMarketplaceListings, useBuyListing } from "@/lib/hooks/useMarketplace";
import { formatCurrency } from "@/lib/utils";
import { MarketplaceListing, MarketplaceFilters, IndustryType } from "@/lib/types";
import {
  Search,
  Plus,
  TrendingUp,
  TrendingDown,
  Store,
  Loader2,
} from "lucide-react";

export default function MarketplacePage() {
  const [filters, setFilters] = useState<MarketplaceFilters>({
    page: 0,
    size: 20,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedListing, setSelectedListing] =
    useState<MarketplaceListing | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("MPESA");

  const { data, isLoading } = useMarketplaceListings({
    ...filters,
    search: searchQuery || undefined,
  });
  const buyMutation = useBuyListing();

  const handleBuy = () => {
    if (!selectedListing) return;
    buyMutation.mutate(
      { listingId: selectedListing.id, paymentMethod },
      { onSuccess: () => setSelectedListing(null) }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Secondary Marketplace
          </h1>
          <p className="text-muted-foreground">
            Buy and sell shares from other investors
          </p>
        </div>
        <Button asChild className="bg-[#2E7D32] hover:bg-[#1B5E20]">
          <Link href="/investor/marketplace/sell">
            <Plus className="mr-2 h-4 w-4" />
            Sell Shares
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by company or campaign..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              value={filters.industry ?? "all"}
              onValueChange={(value) =>
                setFilters({
                  ...filters,
                  industry:
                    value === "all" ? undefined : (value as IndustryType),
                })
              }
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                <SelectItem value="TECHNOLOGY">Technology</SelectItem>
                <SelectItem value="AGRICULTURE">Agriculture</SelectItem>
                <SelectItem value="HEALTHCARE">Healthcare</SelectItem>
                <SelectItem value="FINANCE">Finance</SelectItem>
                <SelectItem value="ENERGY">Energy</SelectItem>
                <SelectItem value="REAL_ESTATE">Real Estate</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.sortBy ?? "recent"}
              onValueChange={(value) =>
                setFilters({ ...filters, sortBy: value })
              }
            >
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="shares_desc">Most Shares</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Listings */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : !data?.content?.length ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Store className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No Listings Available</h3>
            <p className="text-muted-foreground mt-1">
              There are no active listings at the moment. Check back later or
              list your own shares for sale.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.content.map((listing) => {
            const priceChange = listing.originalPricePerShare
              ? ((listing.pricePerShare - listing.originalPricePerShare) /
                  listing.originalPricePerShare) *
                100
              : 0;
            return (
              <Card key={listing.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">
                        {listing.companyName}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {listing.campaignTitle}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">
                      {listing.industry.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Price/Share</p>
                      <p className="font-semibold">
                        {formatCurrency(listing.pricePerShare)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Shares</p>
                      <p className="font-semibold">
                        {listing.sharesListed.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total</p>
                      <p className="font-semibold">
                        {formatCurrency(listing.totalPrice)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">vs. Original</p>
                      <p
                        className={`font-semibold flex items-center gap-1 ${
                          priceChange >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {priceChange >= 0 ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {priceChange >= 0 ? "+" : ""}
                        {priceChange.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      Seller: {listing.sellerName ?? "Anonymous"}
                    </p>
                    <Button
                      size="sm"
                      className="bg-[#2E7D32] hover:bg-[#1B5E20]"
                      onClick={() => setSelectedListing(listing)}
                    >
                      Buy
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Buy Dialog */}
      <Dialog
        open={!!selectedListing}
        onOpenChange={() => setSelectedListing(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Purchase</DialogTitle>
            <DialogDescription>
              You are about to purchase shares from the secondary marketplace.
            </DialogDescription>
          </DialogHeader>
          {selectedListing && (
            <div className="space-y-4">
              <div className="rounded-lg bg-gray-50 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Company</span>
                  <span className="font-medium">
                    {selectedListing.companyName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shares</span>
                  <span className="font-medium">
                    {selectedListing.sharesListed.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price per Share</span>
                  <span className="font-medium">
                    {formatCurrency(selectedListing.pricePerShare)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-base">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-[#2E7D32]">
                    {formatCurrency(selectedListing.totalPrice)}
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <Label className="font-medium">Payment Method</Label>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={setPaymentMethod}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="MPESA" id="pm-mpesa" />
                    <Label htmlFor="pm-mpesa">M-Pesa</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="KCB_BANK" id="pm-kcb" />
                    <Label htmlFor="pm-kcb">KCB Bank</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="CARD" id="pm-card" />
                    <Label htmlFor="pm-card">Card</Label>
                  </div>
                </RadioGroup>
              </div>
              <p className="text-xs text-muted-foreground">
                By proceeding, you agree to the marketplace terms. All sales are
                final once the transaction is completed.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedListing(null)}>
              Cancel
            </Button>
            <Button
              className="bg-[#2E7D32] hover:bg-[#1B5E20]"
              onClick={handleBuy}
              disabled={buyMutation.isPending}
            >
              {buyMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Confirm Purchase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
