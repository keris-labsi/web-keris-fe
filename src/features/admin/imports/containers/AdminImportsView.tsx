"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppsQuery } from "@/shared/api/apps/hooks";
import {
  useDeleteImportMutation,
  useImportsQuery,
} from "@/shared/api/imports/hooks";
import type { ImportStatus } from "@/shared/api/imports/types";
import { AppLogo } from "@/shared/components/AppLogo";
import { PageHeading } from "@/shared/components/PageHeading";
import { Button, buttonClasses } from "@/shared/components/ui/Button";

type SortOrder = "newest" | "oldest";

const STATUS_STYLE: Record<ImportStatus, { label: string; badge: string }> = {
  pending: { label: "Menunggu", badge: "bg-canvas text-text-secondary" },
  processing: { label: "Diproses", badge: "bg-brand-soft text-brand" },
  labeling: { label: "Pelabelan AI", badge: "bg-warning-soft text-warning" },
  completed: { label: "Selesai", badge: "bg-success-soft text-success" },
  failed: { label: "Gagal", badge: "bg-danger-soft text-danger" },
};

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateTime(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function toLocalDateKey(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function AdminImportsView() {
  const [selectedApp, setSelectedApp] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const appsQuery = useAppsQuery();
  const importsQuery = useImportsQuery({
    appId: selectedApp === "all" ? undefined : selectedApp,
  });
  const deleteImportMutation = useDeleteImportMutation();

  const apps = useMemo(() => appsQuery.data ?? [], [appsQuery.data]);
  const appById = useMemo(() => {
    const map = new Map<string, (typeof apps)[number]>();
    for (const app of apps) {
      map.set(app.id, app);
    }
    return map;
  }, [apps]);

  const filteredImports = useMemo(() => {
    const items = (importsQuery.data ?? []).filter((item) => {
      const dateStr = toLocalDateKey(item.created_at);
      const matchesDate = !selectedDate || dateStr === selectedDate;
      return matchesDate;
    });

    return [...items].sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [importsQuery.data, selectedDate, sortOrder]);

  function handleResetFilters() {
    setSelectedApp("all");
    setSelectedDate("");
    setSortOrder("newest");
  }

  async function handleDelete(importId: string) {
    setDeleteError(null);
    try {
      await deleteImportMutation.mutateAsync(importId);
      if (expandedId === importId) {
        setExpandedId(null);
      }
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Gagal menghapus impor.",
      );
    }
  }

  return (
    <>
      <PageHeading
        title="Imports"
        description="Telusuri riwayat impor dataset ulasan berdasarkan aplikasi, tanggal impor, dan urutan waktu."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void importsQuery.refetch()}
              disabled={importsQuery.isFetching}
            >
              {importsQuery.isFetching ? "Menyegarkan..." : "Segarkan"}
            </Button>
            <Link href="/admin/impor" className={buttonClasses("primary")}>
              Impor CSV
            </Link>
          </div>
        }
      />

      {deleteError ? (
        <div className="rounded-[12px] border border-danger bg-danger-soft px-4 py-3 text-[13px] text-danger">
          {deleteError}
        </div>
      ) : null}

      <section
        aria-label="Filter dan penyortiran imports"
        className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="import-filter-app"
              className="text-[13px] font-medium text-text-primary"
            >
              Aplikasi
            </label>
            <select
              id="import-filter-app"
              value={selectedApp}
              onChange={(event) => setSelectedApp(event.target.value)}
              className="h-[42px] rounded-lg border border-border bg-surface px-3 text-[14px] text-text-primary outline-none transition-colors focus:border-brand"
            >
              <option value="all">Semua aplikasi</option>
              {apps.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="import-filter-date"
              className="text-[13px] font-medium text-text-primary"
            >
              Tanggal impor
            </label>
            <input
              id="import-filter-date"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="h-[42px] rounded-lg border border-border bg-surface px-3 text-[14px] text-text-primary outline-none transition-colors focus:border-brand"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="import-sort-order"
              className="text-[13px] font-medium text-text-primary"
            >
              Urutkan
            </label>
            <select
              id="import-sort-order"
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value as SortOrder)
              }
              className="h-[42px] rounded-lg border border-border bg-surface px-3 text-[14px] text-text-primary outline-none transition-colors focus:border-brand"
            >
              <option value="newest">Dari yang terbaru</option>
              <option value="oldest">Dari yang terlama</option>
            </select>
          </div>
        </div>

        {(selectedApp !== "all" ||
          selectedDate !== "" ||
          sortOrder !== "newest") && (
          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[13px] text-text-secondary">
            <span>Menampilkan {filteredImports.length} riwayat impor</span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer font-medium text-brand hover:underline"
            >
              Reset filter
            </button>
          </div>
        )}
      </section>

      <section aria-label="Daftar imports" className="flex flex-col gap-3">
        {importsQuery.isLoading ? (
          <div className="rounded-[12px] border border-border bg-surface p-8 text-center text-[13px] text-text-secondary shadow-[var(--shadow-card)]">
            Memuat riwayat impor...
          </div>
        ) : importsQuery.isError ? (
          <div className="rounded-[12px] border border-danger bg-danger-soft p-6 text-center text-[13px] text-danger">
            Gagal memuat riwayat impor dari server.
          </div>
        ) : filteredImports.length === 0 ? (
          <div className="rounded-[12px] border border-border bg-surface p-8 text-center shadow-[var(--shadow-card)]">
            <p className="text-[15px] font-semibold text-text-primary">
              Tidak ada data impor yang cocok
            </p>
            <p className="mt-1 text-[13px] text-text-secondary">
              Ubah pilihan aplikasi atau unggah dataset CSV baru melalui halaman
              Impor.
            </p>
          </div>
        ) : (
          filteredImports.map((item) => {
            const isExpanded = expandedId === item.id;
            const app = appById.get(item.app_id);
            const appName = app?.name ?? item.app_id;
            const statusStyle = STATUS_STYLE[item.status] ?? {
              label: item.status,
              badge: "bg-canvas text-text-secondary",
            };

            return (
              <article
                key={item.id}
                className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <AppLogo
                      slug={item.app_id}
                      name={appName}
                      playStoreId={app?.play_store_id}
                      size="md"
                    />
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[15px] font-semibold text-text-primary">
                          {appName}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle.badge}`}
                        >
                          {statusStyle.label}
                        </span>
                        <span className="rounded-md border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                          {item.cleaning_version || "v1"}
                        </span>
                      </div>
                      <p className="text-[13px] font-medium text-text-secondary">
                        {item.filename} ({formatBytes(item.size_bytes)})
                      </p>
                      <p className="text-[12px] text-text-secondary">
                        {formatDateTime(item.created_at)} ·{" "}
                        {item.counts.total_rows.toLocaleString("id-ID")} baris
                        total
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    >
                      {isExpanded ? "Tutup detail" : "Detail"}
                    </Button>
                    <Button
                      variant="outline"
                      disabled={deleteImportMutation.isPending}
                      onClick={() => void handleDelete(item.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>

                {item.error ? (
                  <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-[12px] text-danger">
                    Error: {item.error}
                  </p>
                ) : null}

                {isExpanded ? (
                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 text-[13px] sm:grid-cols-4">
                    <div className="rounded-lg bg-canvas px-3.5 py-2.5">
                      <p className="text-[11px] text-text-secondary">
                        ID Impor
                      </p>
                      <p className="mt-0.5 truncate font-semibold text-text-primary">
                        {item.id}
                      </p>
                    </div>
                    <div className="rounded-lg bg-canvas px-3.5 py-2.5">
                      <p className="text-[11px] text-text-secondary">
                        Baris Valid
                      </p>
                      <p className="mt-0.5 font-semibold text-success">
                        {item.counts.valid_rows.toLocaleString("id-ID")} baris
                      </p>
                    </div>
                    <div className="rounded-lg bg-canvas px-3.5 py-2.5">
                      <p className="text-[11px] text-text-secondary">
                        Baris Ditolak
                      </p>
                      <p className="mt-0.5 font-semibold text-danger">
                        {item.counts.rejected_rows.toLocaleString("id-ID")}{" "}
                        baris
                      </p>
                    </div>
                    <div className="rounded-lg bg-canvas px-3.5 py-2.5">
                      <p className="text-[11px] text-text-secondary">
                        Masuk / Diperbarui
                      </p>
                      <p className="mt-0.5 font-semibold text-text-primary">
                        {item.counts.inserted_rows.toLocaleString("id-ID")} /{" "}
                        {item.counts.updated_rows.toLocaleString("id-ID")}
                      </p>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </section>
    </>
  );
}
