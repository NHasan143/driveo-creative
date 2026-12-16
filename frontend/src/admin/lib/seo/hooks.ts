"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { seoStore } from "./store";
import type { RedirectDraft, SeoSettings } from "./types";

export const seoKeys = {
  all: ["seo"] as const,
  settings: ["seo", "settings"] as const,
  redirects: ["seo", "redirects"] as const,
};

export function useSeoSettings() {
  return useQuery({ queryKey: seoKeys.settings, queryFn: () => seoStore.settings(), retry: false });
}

export function useSaveSeoSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: SeoSettings) => seoStore.saveSettings(settings),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: seoKeys.all }),
  });
}

export function useRedirects() {
  return useQuery({ queryKey: seoKeys.redirects, queryFn: () => seoStore.redirects(), retry: false });
}

export function useSaveRedirect() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draft: RedirectDraft) => seoStore.saveRedirect(draft),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: seoKeys.redirects }),
  });
}

export function useRemoveRedirect() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => seoStore.removeRedirect(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: seoKeys.redirects }),
  });
}
