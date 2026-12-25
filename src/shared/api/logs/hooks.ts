"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchLogById, fetchLogs } from "./api";

export const LOGS_QUERY_KEY = ["logs"] as const;

export function logDetailQueryKey(id: string) {
  return ["logs", id] as const;
}

export function useLogsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: LOGS_QUERY_KEY,
    queryFn: fetchLogs,
    enabled: options?.enabled ?? true,
  });
}

export function useLogQuery(id?: string) {
  return useQuery({
    queryKey: logDetailQueryKey(id ?? ""),
    queryFn: () => fetchLogById(id!),
    enabled: Boolean(id),
  });
}
