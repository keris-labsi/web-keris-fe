"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeading } from "@/shared/components/PageHeading";
import { buttonClasses, Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { MetricCard } from "@/shared/components/ui/MetricCard";
import {
  APP_SENTIMENT_ROWS,
  CLASS_METRIC_ROWS,
  CONFUSION_MATRIX_ROWS,
} from "../constants";
import type { EvaluationSubView } from "../types";

export function EvaluationView() {
  const [subView, setSubView] = useState<EvaluationSubView>("workspace");

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <FilterChip
          active={subView === "workspace"}
          onClick={() => setSubView("workspace")}
        >
          Seluruh data
        </FilterChip>
        <FilterChip
          active={subView === "model"}
          onClick={() => setSubView("model")}
        >
          Evaluasi model v1.2
        </FilterChip>
        <FilterChip
          active={subView === "report"}
          onClick={() => setSubView("report")}
        >
          Metrik per kelas
        </FilterChip>
      </div>

      {subView === "workspace" ? (
        <>
          <PageHeading
            title="Evaluasi seluruh data"
            description="Cakupan seluruh workspace · 6 aplikasi · November 2026"
            action={
              <Link
                href="/rekomendasi?mode=export"
                className={buttonClasses("outline")}
              >
                Ekspor evaluasi
              </Link>
            }
          />

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Data masuk"
              value="50.000"
              detail="Baris dari seluruh impor"
              tone="brand"
            />
            <MetricCard
              label="Data dibuang"
              value="2.000"
              detail="4% · tersedia di log"
              tone="danger"
            />
            <MetricCard
              label="Data dianalisis"
              value="48.000"
              detail="96% dari data masuk"
              tone="brand"
            />
            <MetricCard
              label="Berhasil dilabeli"
              value="48.000"
              detail="100% dari data dianalisis"
              tone="success"
            />
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <article className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-2">
                <h2 className="text-[20px] font-medium leading-[1.45] text-text-primary">
                  Distribusi sentimen seluruh aplikasi
                </h2>
                <span className="text-[36px] font-bold leading-[1.45] text-warning">
                  58% positif
                </span>
                <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
                  {
                    "27.840 positif · 11.760 negatif\n5.040 netral · 3.360 campuran"
                  }
                </p>
                <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                  58% + 24,5% + 10,5% + 7% = 100%
                </p>
              </div>
              <div className="pt-2">
                <Link href="/reviews" className={buttonClasses("primary")}>
                  Telusuri review
                </Link>
              </div>
            </article>

            <article className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-2">
                <h2 className="text-[20px] font-medium leading-[1.45] text-text-primary">
                  Kinerja model memiliki cakupan berbeda
                </h2>
                <p className="text-[12px] font-normal leading-[1.45] text-text-primary">
                  Evaluasi model memakai 1.000 review uji berlabel acuan
                  manusia, bukan seluruh 48.000 prediksi.
                </p>
                <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
                  {
                    "Accuracy 88% · Macro-F1 0,839 · Model v1.2\nDataset uji tetap; tidak digunakan untuk pelatihan."
                  }
                </p>
              </div>
              <div className="pt-2">
                <Button variant="primary" onClick={() => setSubView("model")}>
                  Lihat evaluasi model
                </Button>
              </div>
            </article>
          </section>

          <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                    <th className="px-4 py-3">Aplikasi</th>
                    <th className="px-4 py-3">Dianalisis</th>
                    <th className="px-4 py-3">Positif</th>
                    <th className="px-4 py-3">Negatif</th>
                    <th className="px-4 py-3">Netral</th>
                    <th className="px-4 py-3">Campuran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-[14px] text-text-primary">
                  {APP_SENTIMENT_ROWS.map((row) => (
                    <tr key={row.app} className="hover:bg-canvas/60">
                      <td className="px-4 py-3 font-medium">{row.app}</td>
                      <td className="px-4 py-3">{row.analyzed}</td>
                      <td className="px-4 py-3">{row.positive}</td>
                      <td className="px-4 py-3">{row.negative}</td>
                      <td className="px-4 py-3">{row.neutral}</td>
                      <td className="px-4 py-3">{row.mixed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}

      {subView === "model" ? (
        <>
          <PageHeading
            title="Evaluasi model v1.2"
            description="Set uji tetap · 1.000 review berlabel acuan manusia · tidak dipakai melatih model"
            action={
              <Button variant="primary" onClick={() => setSubView("workspace")}>
                Lihat cakupan seluruh data
              </Button>
            }
          />

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Accuracy"
              value="88%"
              detail="880 prediksi benar / 1.000"
              tone="brand"
            />
            <MetricCard
              label="Macro precision"
              value="0,832"
              detail="Rata-rata 4 kelas"
              tone="brand"
            />
            <MetricCard
              label="Macro recall"
              value="0,847"
              detail="Rata-rata 4 kelas"
              tone="brand"
            />
            <MetricCard
              label="Macro F1"
              value="0,839"
              detail="Rata-rata F1 per kelas"
              tone="brand"
            />
          </section>

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
            <article className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <h2 className="text-[20px] font-medium leading-[1.45] text-text-primary">
                Confusion matrix
              </h2>
              <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                Baris = label acuan · kolom = prediksi
              </p>

              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[460px] border-collapse text-left">
                  <thead>
                    <tr className="bg-brand-soft text-[13px] font-medium text-text-primary">
                      <th className="px-3 py-2.5">Acuan / Prediksi</th>
                      <th className="px-3 py-2.5">Positif</th>
                      <th className="px-3 py-2.5">Negatif</th>
                      <th className="px-3 py-2.5">Netral</th>
                      <th className="px-3 py-2.5">Campuran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-[14px] text-text-primary">
                    {CONFUSION_MATRIX_ROWS.map((row) => (
                      <tr key={row.actual}>
                        <td className="px-3 py-2.5 font-medium">
                          {row.actual}
                        </td>
                        <td className="px-3 py-2.5">{row.positive}</td>
                        <td className="px-3 py-2.5">{row.negative}</td>
                        <td className="px-3 py-2.5">{row.neutral}</td>
                        <td className="px-3 py-2.5">{row.mixed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <article className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-3">
                <h2 className="text-[20px] font-medium leading-[1.45] text-text-primary">
                  Cakupan evaluasi
                </h2>
                <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
                  {
                    "5.000 review benchmark berlabel manusia:\n4.000 untuk train\n1.000 untuk test tetap"
                  }
                </p>
                <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                  TF-IDF di-fit hanya pada train. Duplikat dipisahkan sebelum
                  pembagian data. Evaluasi ini mengukur sentimen, bukan akurasi
                  label isu.
                </p>
                <h3 className="text-[20px] font-medium leading-[1.45] text-text-primary">
                  Baca hasil dengan konteks
                </h3>
                <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                  Distribusi test: 500 positif, 300 negatif, 100 netral, 100
                  campuran. Kelas campuran dan netral perlu perhatian.
                </p>
              </div>
              <div className="pt-2">
                <Button variant="primary" onClick={() => setSubView("report")}>
                  Buka laporan evaluasi
                </Button>
              </div>
            </article>
          </section>

          <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
            <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
              Ringkasan seluruh 48.000 review ditampilkan terpisah. Prediksi
              tanpa label acuan tidak dapat dihitung akurasinya.
            </p>
          </div>
        </>
      ) : null}

      {subView === "report" ? (
        <>
          <PageHeading
            title="Metrik per kelas"
            description="Model v1.2 · 1.000 review dalam set uji tetap"
            action={
              <Button variant="outline" onClick={() => setSubView("model")}>
                Kembali ke evaluasi
              </Button>
            }
          />

          <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                    <th className="px-4 py-3">Kelas</th>
                    <th className="px-4 py-3">Precision</th>
                    <th className="px-4 py-3">Recall</th>
                    <th className="px-4 py-3">F1-score</th>
                    <th className="px-4 py-3">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-[14px] text-text-primary">
                  {CLASS_METRIC_ROWS.map((row) => (
                    <tr
                      key={row.label}
                      className={row.isSummary ? "bg-canvas font-medium" : ""}
                    >
                      <td className="px-4 py-3 font-medium">{row.label}</td>
                      <td className="px-4 py-3">{row.precision}</td>
                      <td className="px-4 py-3">{row.recall}</td>
                      <td className="px-4 py-3">{row.f1}</td>
                      <td className="px-4 py-3">{row.support}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
            <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
              Angka dihitung dari confusion matrix pada halaman sebelumnya.
              Akurasi = 880 / 1.000 = 88%.
            </p>
          </div>

          <section className="flex flex-col gap-2 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
              Apa yang perlu diperbaiki?
            </h2>
            <p className="text-[13px] font-normal leading-[1.45] text-text-secondary">
              Periksa contoh salah prediksi pada kelas netral dan campuran.
              Tambahkan label acuan yang konsisten sebelum melatih versi
              berikutnya.
            </p>
          </section>
        </>
      ) : null}
    </>
  );
}
