"use client";

import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { fetchPlayStoreIcon } from "@/shared/services/play-store-icon-client";
import {
  createApps,
  createCategories,
  createCategory,
  deleteApp,
  fetchAppById,
  fetchAppStats,
  fetchApps,
  fetchCategories,
  updateApp,
} from "./api";
import type {
  CreateAppPayload,
  CreateCategoryPayload,
  FetchAppStatsParams,
  UpdateAppPayload,
} from "./types";

export const APPS_QUERY_KEY = ["apps"] as const;
export const CATEGORIES_QUERY_KEY = ["categories"] as const;

export function appDetailQueryKey(appId: string) {
  return ["apps", appId] as const;
}

export function appStatsQueryKey(appId: string, params?: FetchAppStatsParams) {
  return [
    "app-stats",
    appId,
    params?.range ?? "1m",
    params?.window ?? null,
  ] as const;
}

export function playStoreIconQueryKey(playStoreId: string) {
  return ["play-store-icon", playStoreId] as const;
}

export function usePlayStoreIconQuery(playStoreId?: string) {
  const normalized = playStoreId?.trim() ?? "";
  return useQuery({
    queryKey: playStoreIconQueryKey(normalized),
    queryFn: () => fetchPlayStoreIcon(normalized),
    enabled: Boolean(normalized),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    retry: false,
  });
}

export function useAppStatsQuery(appId?: string, params?: FetchAppStatsParams) {
  return useQuery({
    queryKey: appStatsQueryKey(appId ?? "", params),
    queryFn: () => fetchAppStats(appId!, params),
    enabled: Boolean(appId),
    staleTime: 60_000,
    placeholderData: (previousData) =>
      previousData?.app_id === appId ? previousData : undefined,
  });
}

export function useAppStatsQueries(
  appIds: string[],
  params?: FetchAppStatsParams,
) {
  return useQueries({
    queries: appIds.map((appId) => ({
      queryKey: appStatsQueryKey(appId, params),
      queryFn: () => fetchAppStats(appId, params),
      staleTime: 60_000,
    })),
  });
}

export function useAppsQuery() {
  return useQuery({
    queryKey: APPS_QUERY_KEY,
    queryFn: fetchApps,
  });
}

export function useAppQuery(appId?: string) {
  return useQuery({
    queryKey: appDetailQueryKey(appId ?? ""),
    queryFn: () => fetchAppById(appId!),
    enabled: Boolean(appId),
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: fetchCategories,
  });
}

export function useCreateAppMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAppPayload[]) => createApps(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: APPS_QUERY_KEY });
    },
  });
}

export function useUpdateAppMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateAppPayload) => updateApp(payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: APPS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: appDetailQueryKey(variables.appId),
      });
    },
  });
}

export function useDeleteAppMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (appId: string) => deleteApp(appId),
    onSuccess: (_data, appId) => {
      void queryClient.invalidateQueries({ queryKey: APPS_QUERY_KEY });
      queryClient.removeQueries({ queryKey: appDetailQueryKey(appId) });
      queryClient.removeQueries({ queryKey: ["app-stats", appId] });
    },
  });
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) => createCategory(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}

export function useCreateCategoriesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCategoryPayload[]) => createCategories(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
    },
  });
}
