import { apiClient } from "@/shared/services/api-client";
import type {
  BackendApp,
  BackendAppStats,
  BackendCategory,
  CreateAppPayload,
  CreateCategoryPayload,
  UpdateAppPayload,
} from "./types";

type DataEnvelope<T> = {
  data: T;
};

export async function fetchApps(): Promise<BackendApp[]> {
  const res = await apiClient.get<DataEnvelope<BackendApp[]>>("/api/v1/apps");
  return Array.isArray(res.data) ? res.data : [];
}

export async function fetchAppById(appId: string): Promise<BackendApp> {
  const res = await apiClient.get<DataEnvelope<BackendApp>>(
    `/api/v1/apps/${encodeURIComponent(appId)}`,
  );
  return res.data;
}

export async function createApps(
  payload: CreateAppPayload[],
): Promise<BackendApp[]> {
  const res = await apiClient.post<DataEnvelope<BackendApp[]>>(
    "/api/v1/apps",
    payload,
    { auth: true },
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function updateApp({
  appId,
  name,
  category,
}: UpdateAppPayload): Promise<BackendApp> {
  const body: { name?: string; category?: string } = {};
  if (name !== undefined) body.name = name;
  if (category !== undefined) body.category = category;

  const res = await apiClient.patch<DataEnvelope<BackendApp>>(
    `/api/v1/apps/${encodeURIComponent(appId)}`,
    body,
    { auth: true },
  );
  return res.data;
}

export async function deleteApp(appId: string): Promise<void> {
  await apiClient.delete(`/api/v1/apps/${encodeURIComponent(appId)}`, {
    auth: true,
  });
}

export async function fetchCategories(): Promise<BackendCategory[]> {
  const res =
    await apiClient.get<DataEnvelope<BackendCategory[]>>("/api/v1/categories");
  return Array.isArray(res.data) ? res.data : [];
}

export async function createCategory(
  payload: CreateCategoryPayload,
): Promise<BackendCategory> {
  const res = await apiClient.post<DataEnvelope<BackendCategory>>(
    "/api/v1/categories",
    payload,
    { auth: true },
  );
  return res.data;
}

export async function fetchAppStats(appId: string): Promise<BackendAppStats> {
  const res = await apiClient.get<DataEnvelope<BackendAppStats>>(
    `/api/v1/stats/${encodeURIComponent(appId)}`,
  );
  return res.data;
}
