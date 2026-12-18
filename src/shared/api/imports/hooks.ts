"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createImport, deleteImport, fetchImports } from "./api";
import type { CreateImportPayload, FetchImportsParams } from "./types";

export const IMPORTS_QUERY_KEY = ["imports"] as const;

export function importsQueryKey(params: FetchImportsParams = {}) {
  return [
    ...IMPORTS_QUERY_KEY,
    params.appId ?? "all",
    params.importId ?? "",
    params.limit ?? 50,
  ] as const;
}

export function useImportsQuery(params: FetchImportsParams = {}) {
  return useQuery({
    queryKey: importsQueryKey(params),
    queryFn: () => fetchImports(params),
  });
}

export function useCreateImportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateImportPayload) => createImport(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: IMPORTS_QUERY_KEY });
    },
  });
}

export function useDeleteImportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (importId: string) => deleteImport(importId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: IMPORTS_QUERY_KEY });
    },
  });
}
