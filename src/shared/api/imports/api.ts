import { apiClient } from "@/shared/services/api-client";
import type {
  BackendImport,
  CreateImportPayload,
  FetchImportsParams,
} from "./types";

type DataEnvelope<T> = {
  data: T;
};

export async function fetchImports(
  params: FetchImportsParams = {},
): Promise<BackendImport[]> {
  const res = await apiClient.get<DataEnvelope<BackendImport[]>>(
    "/api/v1/imports",
    {
      query: {
        appId: params.appId,
        importId: params.importId,
        limit: params.limit,
      },
    },
  );
  return Array.isArray(res.data) ? res.data : [];
}

export async function createImport({
  appId,
  file,
}: CreateImportPayload): Promise<BackendImport> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await apiClient.postFormData<DataEnvelope<BackendImport>>(
    "/api/v1/imports",
    formData,
    {
      auth: true,
      query: { appId },
    },
  );
  return res.data;
}

export async function deleteImport(importId: string): Promise<void> {
  await apiClient.delete("/api/v1/imports", {
    auth: true,
    query: { importId },
  });
}
