"use client";

import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createApps,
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
  UpdateAppPayload,
} from "./types";

export const APPS_QUERY_KEY = ["apps"] as const;
export const CATEGORIES_QUERY_KEY = ["categories"] as const;

export function appDetailQueryKey(appId: string) {
  return ["apps", appId] as const;
}

export function appStatsQueryKey(appId: string) {
  return ["app-stats", appId] as const;
}

export function useAppStatsQueries(appIds: string[]) {
  return useQueries({
    queries: appIds.map((appId) => ({
      queryKey: appStatsQueryKey(appId),
      queryFn: () => fetchAppStats(appId),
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
