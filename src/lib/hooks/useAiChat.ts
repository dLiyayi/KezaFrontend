"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { aiApi } from "@/lib/api/ai";

export function useAiSessions() {
  return useQuery({
    queryKey: ["ai", "sessions"],
    queryFn: () => aiApi.getSessions(),
  });
}

export function useCreateAiSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => aiApi.createSession(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai", "sessions"] });
    },
  });
}

export function useAiSessionMessages(sessionId: string) {
  return useQuery({
    queryKey: ["ai", "sessions", sessionId, "messages"],
    queryFn: () => aiApi.getSessionMessages(sessionId),
    enabled: !!sessionId,
  });
}

export function useSendAiMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, message, context }: { sessionId: string; message: string; context?: string }) =>
      aiApi.sendMessage(sessionId, message, context),
    onSuccess: (_, { sessionId }) => {
      queryClient.invalidateQueries({ queryKey: ["ai", "sessions", sessionId, "messages"] });
      queryClient.invalidateQueries({ queryKey: ["ai", "sessions"] });
    },
  });
}

export function useDeleteAiSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => aiApi.deleteSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai", "sessions"] });
    },
  });
}
