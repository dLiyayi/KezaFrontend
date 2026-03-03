"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { watchlistApi } from "@/lib/api/watchlist";

export function useWatchlist() {
  return useQuery({
    queryKey: ["watchlist"],
    queryFn: () => watchlistApi.getAll(),
  });
}

export function useIsWatchlisted(campaignId: string) {
  return useQuery({
    queryKey: ["watchlist", "check", campaignId],
    queryFn: () => watchlistApi.check(campaignId),
    enabled: !!campaignId,
  });
}

export function useAddToWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: string) => watchlistApi.add(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });
}

export function useRemoveFromWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: string) => watchlistApi.remove(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });
}
