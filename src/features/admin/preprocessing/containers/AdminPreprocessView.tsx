"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeading } from "@/shared/components/PageHeading";
import { buttonClasses, Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { MetricCard } from "@/shared/components/ui/MetricCard";
import {
  DISCARDED_DATA_ROWS,
  PREPROCESSING_EXAMPLES,
  PREPROCESSING_STAGES,
} from "../../constants";

type PreprocessSubView = "config" | "discarded" | "result" | "tfidf";

export function AdminPreprocessView() {
  const [subView, setSubView] = useState<PreprocessSubView>("config");

  if (subView === "discarded") {
    return (
      <>
        <PageHeading
          title="Tinjau pembuangan data"
          description="500 baris kandidat dibuang · data disimpan di log, bukan dihapus permanen"
          action={
            <Button variant="primary" onClick={() => setSubView("result")}>
              Jalankan preprocessing
            </Button>
          }
        />

        <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                  <th className="px-4 py-3">ID Review</th>
                  <th className="px-4 py-3">Alasan pembuangan</th>
                  <th className="px-4 py-3">Contoh teks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[14px] text-text-primary">
                {DISCARDED_DATA_ROWS.map((row) => (
                  <tr key={row.reviewId} className="hover:bg-canvas/60">
                    <td className="px-4 py-3 font-medium">{row.reviewId}</td>
                    <td className="px-4 py-3">{row.reason}</td>
                    <td className="px-4 py-3">{row.snippet}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setSubView("result")}>
            Konfirmasi & proses 10.000 baris
          </Button>
          <Button variant="outline" onClick={() => setSubView("config")}>
            Kembali ke konfigurasi
          </Button>
        </div>
      </>
    );
  }

  if (subView === "result") {
    return (
      <>
        <PageHeading
          title="Teks siap diekstraksi"
          description="10.000 review diproses · 500 baris dikeluarkan"
          action={
            <Button variant="primary" onClick={() => setSubView("tfidf")}>
              Lanjut ke TF-IDF
            </Button>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Masuk"
            value="10.500"
            detail="Baris CSV awal"
            tone="brand"
          />
          <MetricCard
            label="Dibuang"
            value="500"
            detail="4,76% dari data masuk"
            tone="danger"
          />
          <MetricCard
            label="Diproses"
            value="10.000"
            detail="95,24% dari data masuk"
            tone="brand"
          />
          <MetricCard
            label="Tahap selesai"
            value="4 dari 4"
            detail="Case folding sampai stemming"
            tone="success"
          />
        </section>

        <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                  <th className="px-4 py-3">Tahap</th>
                  <th className="px-4 py-3">Contoh hasil NP-0001</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[14px] text-text-primary">
                {PREPROCESSING_EXAMPLES.map((row) => (
                  <tr key={row.stage} className="hover:bg-canvas/60">
                    <td className="px-4 py-3 font-medium">{row.stage}</td>
                    <td className="px-4 py-3">{row.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setSubView("tfidf")}>
            Ekstraksi fitur TF-IDF
          </Button>
          <Button variant="outline" onClick={() => setSubView("discarded")}>
            Lihat 500 data dibuang
          </Button>
        </div>
      </>
    );
  }

  if (subView === "tfidf") {
    return (
      <>
        <PageHeading
          title="Ekstraksi fitur TF-IDF"
          description="10.000 dokumen · vocabulary tersimpan untuk prediksi model v1.2"
          action={
            <Link href="/admin/pelabelan" className={buttonClasses("primary")}>
              Lanjut ke pelabelan
            </Link>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MetricCard
            label="Dokumen diproses"
            value="10.000"
            detail="Siap diberi label"
            tone="brand"
          />
          <MetricCard
            label="Ukuran vocabulary"
            value="4.820"
            detail="Unigram + bigram"
            tone="brand"
          />
          <MetricCard
            label="Status fitur"
            value="Siap"
            detail="TF-IDF di-fit hanya pada train"
            tone="success"
          />
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin/pelabelan" className={buttonClasses("primary")}>
            Buka pelabelan data
          </Link>
          <Button variant="outline" onClick={() => setSubView("result")}>
            Kembali ke hasil preprocessing
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeading
        title="Siapkan teks untuk analisis"
        description="NusaPay · 10.500 baris masuk · teks asli tidak ditimpa"
        action={
          <Button variant="primary" onClick={() => setSubView("discarded")}>
            Tinjau perubahan & pembuangan
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_368px]">
        <article className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
            Tahapan preprocessing
          </h2>
          <div className="flex flex-col gap-3">
            {PREPROCESSING_STAGES.map((stage) => (
              <div
                key={stage.title}
                className="flex flex-col gap-1 rounded-lg border border-border bg-canvas p-3"
              >
                <span className="text-[14px] font-medium text-text-primary">
                  {stage.title}
                </span>
                <span className="text-[12px] font-normal text-text-secondary">
                  {stage.description}
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <FilterChip active>Bahasa Indonesia</FilterChip>
            <FilterChip active>Negasi dipertahankan</FilterChip>
          </div>
        </article>

        <aside className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-3">
            <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
              Kebijakan pembuangan
            </h2>
            <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
              {
                "Duplikat: simpan baris pertama.\nTeks kosong: keluarkan.\nTeks kosong setelah diproses: keluarkan.\nDi luar periode: keluarkan."
              }
            </p>
            <span className="text-[24px] font-bold leading-[1.45] text-warning">
              500 kandidat dibuang
            </span>
            <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
              {
                "400 duplikat\n60 teks kosong\n30 di luar periode\n10 kosong setelah preprocessing"
              }
            </p>
            <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
              Data dibuang dipisahkan ke log, bukan dihapus permanen. Tinjau
              sebelum menerapkan.
            </p>
          </div>
          <div className="pt-2">
            <Button variant="primary" onClick={() => setSubView("discarded")}>
              Lihat data dibuang
            </Button>
          </div>
        </aside>
      </section>

      <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
        <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
          Jika CSV sudah dipreprocessing oleh tim lain, tahapan dapat dilewati
          setelah format dan metadata diperiksa. Konfigurasi disimpan per versi.
        </p>
      </div>
    </>
  );
}
