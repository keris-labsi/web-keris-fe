export type ImportStatus =
  "pending" | "processing" | "labeling" | "completed" | "failed";

export type BackendImportCounts = {
  total_rows: number;
  valid_rows: number;
  rejected_rows: number;
  inserted_rows: number;
  updated_rows: number;
};

export type BackendImport = {
  id: string;
  app_id: string;
  filename: string;
  size_bytes: number;
  status: ImportStatus;
  cleaning_version: string;
  counts: BackendImportCounts;
  error?: string;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
  attempts: number;
};

export type FetchImportsParams = {
  appId?: string;
  importId?: string;
  limit?: number;
};

export type CreateImportPayload = {
  appId: string;
  file: File;
};
