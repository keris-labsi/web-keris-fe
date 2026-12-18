"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeading } from "@/shared/components/PageHeading";
import { buttonClasses, Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { EXPORT_FORMATS, RECOMMENDATION_ITEMS } from "../constants";
import type { ExportFormat } from "../types";

type RecommendationsViewProps = {
  initialExportMode?: boolean;
};

export function RecommendationsView({
  initialExportMode = false,
}: RecommendationsViewProps) {
  const [isExportMode, setIsExportMode] = useState(initialExportMode);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("PDF");

  if (isExportMode) {
    return (
      <>
        <PageHeading
          title="Ringkasan siap ditinjau"
          description="NusaPay · dataset v3 · November 2026"
          action={
            <Link
              href="/analisis?app=nusapay"
              className={buttonClasses("outline")}
            >
              Kembali ke analisis
            </Link>
          }
        />

        <section className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
          <h2 className="text-[28px] font-bold leading-[1.45] text-text-primary">
            Laporan analisis NusaPay
          </h2>
          <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
            Cakupan: 10.000 review · periode 1–30 November 2026
          </p>
          <p className="text-[20px] font-bold leading-[1.45] text-text-primary">
            54% positif · 28% negatif · 11% netral · 7% campuran
          </p>
          <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
            {
              "Keluhan utama: transfer gagal, 1.000 review.\nApresiasi utama: kemudahan transaksi, 2.100 review."
            }
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {EXPORT_FORMATS.map((format) => (
              <FilterChip
                key={format}
                active={exportFormat === format}
                onClick={() => setExportFormat(format)}
              >
                {format}
              </FilterChip>
            ))}
          </div>

          <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
            Ini pratinjau ringkasan ({exportFormat}). Belum ada file yang
            diunduh.
          </p>

          <div className="pt-1">
            <Button variant="primary" onClick={() => setIsExportMode(false)}>
              Selesai
            </Button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeading
        title="Ubah insight menjadi rencana"
        description="Usulan berdasarkan review NusaPay · perlu validasi tim produk dan layanan"
        action={
          <Button variant="outline" onClick={() => setIsExportMode(true)}>
            Ekspor rencana
          </Button>
        }
      />

      <nav
        aria-label="Analytics navigation"
        className="flex flex-wrap items-center gap-2"
      >
        <Link
          href="/analisis?app=nusapay"
          className="inline-flex items-center rounded-lg border border-border bg-surface px-3 py-2 text-[12px] font-semibold leading-[1.45] text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary"
        >
          Ringkasan
        </Link>
        <Link
          href="/reviews"
          className="inline-flex items-center rounded-lg border border-border bg-surface px-3 py-2 text-[12px] font-semibold leading-[1.45] text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary"
        >
          Review
        </Link>
        <FilterChip active>Rekomendasi</FilterChip>
      </nav>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {RECOMMENDATION_ITEMS.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex flex-col gap-3">
              <div>
                <FilterChip active>{item.tag}</FilterChip>
              </div>
              <h2 className="text-[24px] font-bold leading-[1.45] text-text-primary">
                {item.title}
              </h2>
              <p className="text-[14px] font-normal leading-[1.45] text-text-primary">
                {item.description}
              </p>
              <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
                {`${item.evidence}\n${item.owner}\n${item.status}`}
              </p>
            </div>
            <div>
              <Link href={item.ctaHref} className={buttonClasses("primary")}>
                {item.ctaLabel}
              </Link>
            </div>
          </article>
        ))}
      </section>

      <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
        <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
          Rekomendasi bersifat usulan; tidak membuktikan penyebab teknis atau
          menjanjikan hasil perbaikan.
        </p>
      </div>
    </>
  );
}
