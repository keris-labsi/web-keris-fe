import { apiClient } from "@/shared/services/api-client";
import type { BackendLog } from "./types";

type DataEnvelope<T> = {
  data: T;
};

export async function fetchLogs(): Promise<BackendLog[]> {
  const res = await apiClient.get<DataEnvelope<BackendLog[] | null>>(
    "/api/v1/logs",
    { auth: true },
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function fetchLogById(id: string): Promise<BackendLog> {
  const res = await apiClient.get<DataEnvelope<BackendLog>>(
    `/api/v1/logs/${encodeURIComponent(id)}`,
    { auth: true },
  );
  return res.data;
}
