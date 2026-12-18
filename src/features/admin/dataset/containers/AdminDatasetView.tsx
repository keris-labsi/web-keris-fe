"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAppsQuery } from "@/shared/api/apps/hooks";
import { useImportsQuery } from "@/shared/api/imports/hooks";
import { PageHeading } from "@/shared/components/PageHeading";
import { buttonClasses } from "@/shared/components/ui/Button";
import { MetricCard } from "@/shared/components/ui/MetricCard";

export function AdminDatasetView() {
  const appsQuery = useAppsQuery();
  const importsQuery = useImportsQuery();

  const apps = useMemo(() => appsQuery.data ?? [], [appsQuery.data]);
  const imports = useMemo(() => importsQuery.data ?? [], [importsQuery.data]);

  const appNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const app of apps) {
      map.set(app.id, app.name);
    }
    return map;
  }, [apps]);

  const metrics = useMemo(() => {
    const totalRows = imports.reduce(
      (sum, item) => sum + (item.counts?.total_rows ?? 0),
      0,
    );
    const validRows = imports.reduce(
      (sum, item) => sum + (item.counts?.valid_rows ?? 0),
      0,
    );
    const rejectedRows = imports.reduce(
      (sum, item) => sum + (item.counts?.rejected_rows ?? 0),
      0,
    );
    const activeJobs = imports.filter(
      (item) =>
        item.status === "pending" ||
        item.status === "processing" ||
        item.status === "labeling",
    ).length;

    return { totalRows, validRows, rejectedRows, activeJobs };
  }, [imports]);

  return (
    <>
      <PageHeading
        title="Kelola dataset aplikasi"
        description="Pantau aplikasi terdaftar, impor dataset CSV, dan status pemrosesan dari backend."
        action={
          <Link href="/admin/impor" className={buttonClasses("primary")}>
            Impor CSV
          </Link>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Aplikasi"
          value={appsQuery.isLoading ? "..." : String(apps.length)}
          detail="Terdaftar di katalog"
          tone="brand"
        />
        <MetricCard
          label="Baris masuk"
          value={
            importsQuery.isLoading
              ? "..."
              : metrics.totalRows.toLocaleString("id-ID")
          }
          detail={`${imports.length} riwayat impor`}
          tone="brand"
        />
        <MetricCard
          label="Siap dianalisis"
          value={
            importsQuery.isLoading
              ? "..."
              : metrics.validRows.toLocaleString("id-ID")
          }
          detail={`${metrics.rejectedRows.toLocaleString("id-ID")} baris ditolak`}
          tone="success"
        />
        <MetricCard
          label="Job aktif"
          value={importsQuery.isLoading ? "..." : String(metrics.activeJobs)}
          detail="Pending / processing / labeling"
          tone="brand"
        />
      </section>

      <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
        {importsQuery.isLoading ? (
          <div className="p-8 text-center text-[13px] text-text-secondary">
            Memuat data impor...
          </div>
        ) : imports.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-text-secondary">
            Belum ada dataset yang diimpor. Klik &quot;Impor CSV&quot; untuk
            memulai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                  <th className="px-4 py-3">File Dataset</th>
                  <th className="px-4 py-3">Aplikasi</th>
                  <th className="px-4 py-3">Baris Valid / Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Versi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[14px] text-text-primary">
                {imports.map((item) => (
                  <tr key={item.id} className="hover:bg-canvas/60">
                    <td className="px-4 py-3 font-medium">{item.filename}</td>
                    <td className="px-4 py-3">
                      {appNameById.get(item.app_id) ?? item.app_id}
                    </td>
                    <td className="px-4 py-3">
                      {item.counts.valid_rows.toLocaleString("id-ID")} /{" "}
                      {item.counts.total_rows.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 capitalize">{item.status}</td>
                    <td className="px-4 py-3">
                      {item.cleaning_version || "v1"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <Link href="/admin/imports" className={buttonClasses("primary")}>
          Lihat detail semua impor
        </Link>
        <Link href="/admin/apps" className={buttonClasses("outline")}>
          Kelola aplikasi
        </Link>
      </section>
    </>
  );
}
