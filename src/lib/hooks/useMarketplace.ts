import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { marketplaceApi } from "@/lib/api/marketplace";
import { MarketplaceFilters } from "@/lib/types";

export function useMarketplaceListings(filters?: MarketplaceFilters) {
  return useQuery({
    queryKey: ["marketplace", "listings", filters],
    queryFn: () => marketplaceApi.getListings(filters),
  });
}

export function useMyListings() {
  return useQuery({
    queryKey: ["marketplace", "my-listings"],
    queryFn: () => marketplaceApi.getMyListings(),
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: marketplaceApi.createListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketplace"] });
    },
  });
}

export function useBuyListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      listingId,
      paymentMethod,
    }: {
      listingId: string;
      paymentMethod: string;
    }) => marketplaceApi.buyListing(listingId, paymentMethod),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketplace"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });
}

export function useCancelListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: marketplaceApi.cancelListing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["marketplace"] });
    },
  });
}

export function useMarketplaceListing(id: string) {
  return useQuery({
    queryKey: ["marketplace", "listing", id],
    queryFn: () => marketplaceApi.getListingById(id),
    enabled: !!id,
  });
}
