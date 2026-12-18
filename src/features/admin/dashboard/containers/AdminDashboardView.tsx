"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  useAppStatsQueries,
  useAppsQuery,
  useCategoriesQuery,
} from "@/shared/api/apps/hooks";
import { useImportsQuery } from "@/shared/api/imports/hooks";
import { UniversalSearchBar } from "@/shared/components/UniversalSearchBar";
import { Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { MetricCard } from "@/shared/components/ui/MetricCard";
import { AppSummaryCard } from "../components/AppSummaryCard";
import { PageHeading } from "@/shared/components/PageHeading";

const PAGE_SIZE = 6;
const ALL_CATEGORY = "Semua";

function formatNumber(value: number): string {
  return value.toLocaleString("id-ID");
}

function formatPercent(value: number): string {
  return `${value.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;
}

function formatDataMonth(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function AdminDashboardView() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [page, setPage] = useState(1);

  const appsQuery = useAppsQuery();
  const categoriesQuery = useCategoriesQuery();
  const importsQuery = useImportsQuery({ limit: 200 });

  const apps = useMemo(() => appsQuery.data ?? [], [appsQuery.data]);

  const categoryNames = useMemo(() => {
    const names = new Set<string>();
    for (const category of categoriesQuery.data ?? []) {
      const trimmed = category.name.trim();
      if (trimmed) names.add(trimmed);
    }
    for (const app of apps) {
      const trimmed = app.category?.trim();
      if (trimmed) names.add(trimmed);
    }
    return Array.from(names);
  }, [apps, categoriesQuery.data]);

  const filteredApps = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesCategory =
        selectedCategory === ALL_CATEGORY || app.category === selectedCategory;
      const matchesQuery =
        !normalized ||
        app.name.toLowerCase().includes(normalized) ||
        (app.category ?? "").toLowerCase().includes(normalized) ||
        (app.play_store_id ?? "").toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [apps, query, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleApps = useMemo(
    () =>
      filteredApps.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      ),
    [currentPage, filteredApps],
  );

  const visibleAppIds = useMemo(
    () => visibleApps.map((app) => app.id),
    [visibleApps],
  );
  const statsQueries = useAppStatsQueries(visibleAppIds);

  const importSummary = useMemo(() => {
    const imports = importsQuery.data ?? [];
    let totalRows = 0;
    let rejectedRows = 0;
    for (const item of imports) {
      totalRows += item.counts.total_rows || 0;
      rejectedRows += item.counts.rejected_rows || 0;
    }
    const rejectedPct = totalRows > 0 ? (rejectedRows / totalRows) * 100 : 0;
    return {
      totalRows,
      rejectedRows,
      analyzedRows: Math.max(0, totalRows - rejectedRows),
      rejectedPct,
    };
  }, [importsQuery.data]);

  const latestImport = useMemo(() => {
    const imports = importsQuery.data ?? [];
    if (imports.length === 0) return null;
    return [...imports].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )[0];
  }, [importsQuery.data]);

  const dataMonth = formatDataMonth(
    latestImport?.finished_at ?? latestImport?.created_at,
  );
  const dataPeriodLabel = dataMonth ? `Data ${dataMonth}` : "Data terbaru";
  const isFiltering = query.trim() !== "" || selectedCategory !== ALL_CATEGORY;

  const importsLoading = importsQuery.isLoading;
  const importsError = importsQuery.isError;

  function resetFilters() {
    setQuery("");
    setSelectedCategory(ALL_CATEGORY);
    setPage(1);
  }

  return (
    <>
      <PageHeading
        title="Dashboard"
        description="Ringkasan Umum admin data AppInsight"
      />

      <UniversalSearchBar
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
        onSubmit={() => {
          const trimmed = query.trim();
          router.push(
            trimmed ? `/ai-mode?q=${encodeURIComponent(trimmed)}` : "/ai-mode",
          );
        }}
        placeholder="Cari aplikasi keuangan"
        secondaryChipLabel="Pencarian"
        onSecondaryChipClick={() => setPage(1)}
        actionLabel="AI mode"
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Aplikasi"
          value={appsQuery.isLoading ? "..." : formatNumber(apps.length)}
          detail={`${formatNumber(categoryNames.length)} kategori · ${isFiltering ? "filter aktif" : "semua ditampilkan"}`}
          tone="brand"
          accent={false}
        />
        <MetricCard
          label="Review dianalisis"
          value={
            importsLoading
              ? "..."
              : importsError
                ? "—"
                : formatNumber(importSummary.analyzedRows)
          }
          detail={
            importsLoading
              ? "Memuat data impor..."
              : importsError
                ? "Gagal memuat data impor"
                : `Dari ${formatNumber(importSummary.totalRows)} baris impor`
          }
          tone="neutral"
          accent={false}
        />
        <MetricCard
          label="Data dibuang"
          value={
            importsLoading
              ? "..."
              : importsError
                ? "—"
                : formatNumber(importSummary.rejectedRows)
          }
          detail={
            importsLoading
              ? "Memuat data impor..."
              : importsError
                ? "Gagal memuat data impor"
                : `${formatPercent(importSummary.rejectedPct)} · alasan dapat ditelusuri`
          }
          tone="danger"
          accent={false}
        />
        <MetricCard
          label="Label perlu ditinjau"
          value="—"
          detail="Belum tersedia"
          tone="warning"
          accent={false}
        />
      </section>

      {importsError ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-danger/30 bg-danger-soft px-4 py-3 text-[13px] text-danger">
          <span>
            Gagal memuat ringkasan impor. Metrik review dan data dibuang belum
            tersedia.
          </span>
          <Button variant="outline" onClick={() => void importsQuery.refetch()}>
            Coba lagi
          </Button>
        </section>
      ) : null}

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[ALL_CATEGORY, ...categoryNames].map((category) => (
            <FilterChip
              key={category}
              active={selectedCategory === category}
              onClick={() => {
                setSelectedCategory(category);
                setPage(1);
              }}
            >
              {category}
            </FilterChip>
          ))}
        </div>
        <span className="text-[12px] font-normal leading-[1.45] text-text-secondary">
          {formatNumber(filteredApps.length)} aplikasi · {dataPeriodLabel}
        </span>
      </section>

      {appsQuery.isLoading ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
            <div
              key={idx}
              className="h-40 animate-pulse rounded-[12px] border border-border bg-surface p-5"
            />
          ))}
        </section>
      ) : appsQuery.isError ? (
        <section className="flex flex-col items-start gap-3 rounded-[12px] border border-danger/30 bg-danger-soft p-6">
          <h2 className="text-[18px] font-bold text-text-primary">
            Gagal memuat daftar aplikasi
          </h2>
          <p className="text-[14px] text-text-secondary">
            {appsQuery.error instanceof Error
              ? appsQuery.error.message
              : "Terjadi kesalahan saat menghubungi server."}
          </p>
          <Button variant="outline" onClick={() => void appsQuery.refetch()}>
            Coba lagi
          </Button>
        </section>
      ) : filteredApps.length === 0 ? (
        <section className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
          <h2 className="text-[18px] font-bold text-text-primary">
            Aplikasi tidak ditemukan
          </h2>
          <p className="text-[14px] text-text-secondary">
            {apps.length === 0
              ? "Belum ada aplikasi yang terdaftar di sistem."
              : `Tidak ada aplikasi yang cocok dengan pencarian “${query}” pada kategori ${selectedCategory}.`}
          </p>
          {apps.length > 0 ? (
            <Button variant="outline" onClick={resetFilters}>
              Reset filter
            </Button>
          ) : null}
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleApps.map((app, index) => {
            const statsQuery = statsQueries[index];
            const stats = statsQuery?.data;
            const hasReviews = stats ? stats.reviews > 0 : false;
            const positivePct =
              stats !== undefined
                ? hasReviews
                  ? Math.round((stats.positive.count / stats.reviews) * 100)
                  : 0
                : null;
            const negativePct =
              stats !== undefined
                ? hasReviews
                  ? Math.round((stats.negative.count / stats.reviews) * 100)
                  : 0
                : null;

            return (
              <AppSummaryCard
                key={app.id}
                id={app.id}
                name={app.name}
                playStoreId={app.play_store_id}
                category={app.category}
                reviewCount={stats ? stats.reviews : null}
                positivePct={positivePct}
                negativePct={negativePct}
                statsLoading={statsQuery?.isLoading ?? false}
              />
            );
          })}
        </section>
      )}

      {filteredApps.length > 0 ? (
        <section className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12px] font-normal leading-[1.45] text-text-secondary">
            Halaman {currentPage} dari {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setPage(Math.max(1, currentPage - 1))}
            >
              Sebelumnya
            </Button>
            <Button
              variant="outline"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            >
              Berikutnya
            </Button>
          </div>
        </section>
      ) : null}
    </>
  );
}
