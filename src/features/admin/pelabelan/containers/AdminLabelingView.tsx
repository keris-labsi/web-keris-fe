"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeading } from "@/shared/components/PageHeading";
import { buttonClasses, Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { MetricCard } from "@/shared/components/ui/MetricCard";

type LabelingSubView =
  "setup" | "results" | "review" | "saved" | "publish" | "published";

export function AdminLabelingView() {
  const [subView, setSubView] = useState<LabelingSubView>("setup");
  const [selectedSentiment, setSelectedSentiment] = useState("Campuran");

  if (subView === "published") {
    return (
      <>
        <PageHeading
          title="Dataset v4 dipublikasikan"
          description="NusaPay v4 kini menjadi dataset aktif di workspace."
          action={
            <Link href="/admin/dataset" className={buttonClasses("primary")}>
              Kembali ke dataset
            </Link>
          }
        />

        <div className="rounded-[12px] border-l-4 border-success bg-success-soft px-5 py-4">
          <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
            Publikasi berhasil dicatat di log aktivitas. Analyst dan Customer
            Service kini melihat data v4.
          </p>
        </div>
      </>
    );
  }

  if (subView === "publish") {
    return (
      <>
        <PageHeading
          title="Tinjau publikasi NusaPay v4"
          description="Periksa status sebelum mengganti dataset aktif."
          action={
            <Button variant="outline" onClick={() => setSubView("results")}>
              Kembali ke hasil pelabelan
            </Button>
          }
        />

        <section className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[24px] font-bold leading-[1.45] text-warning">
            619 review belum ditinjau
          </h2>
          <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
            Publikasi ditahan pada skenario ini sampai antrean tinjauan
            diselesaikan atau dikonfirmasi siap terbit.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip active>Preprocessing selesai</FilterChip>
            <FilterChip active>10.000 prediksi</FilterChip>
            <FilterChip>Tinjauan belum lengkap</FilterChip>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => setSubView("review")}>
              Lanjutkan tinjauan
            </Button>
            <Button variant="primary" onClick={() => setSubView("published")}>
              Publikasikan dataset v4
            </Button>
          </div>
        </section>

        <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
          <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
            Dataset aktif v3 tetap dipakai di dashboard sampai v4 siap dan
            dipublikasikan.
          </p>
        </div>
      </>
    );
  }

  if (subView === "saved") {
    return (
      <>
        <PageHeading
          title="Koreksi label tersimpan"
          description={`NP-0001 diperbarui menjadi ${selectedSentiment}.`}
          action={
            <Button variant="primary" onClick={() => setSubView("publish")}>
              Tinjau publikasi
            </Button>
          }
        />

        <div className="rounded-[12px] border-l-4 border-success bg-success-soft px-5 py-4">
          <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
            Koreksi dicatat di log aktivitas tanpa menimpa teks asli. Distribusi
            sentimen diperbarui otomatis.
          </p>
        </div>
      </>
    );
  }

  if (subView === "review") {
    return (
      <>
        <PageHeading
          title="Tinjau label berkeyakinan rendah"
          description="Review 1 dari 620 · teks asli dan prediksi tetap tercatat"
          action={
            <Button variant="outline" onClick={() => setSubView("results")}>
              Kembali ke hasil
            </Button>
          }
        />

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <article className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <span className="text-[12px] text-text-secondary">NP-0001</span>
            <p className="text-[24px] font-medium leading-[1.45] text-text-primary md:text-[28px]">
              “Transaksi cepat, tetapi CS lambat merespons.”
            </p>
            <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
              {"Prediksi awal: Negatif · skor 0,54\nUsulan tinjauan: Campuran"}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <FilterChip>Negatif</FilterChip>
              <FilterChip active>Campuran</FilterChip>
            </div>
          </article>

          <aside className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
              Koreksi label
            </h2>
            <span className="text-[12px] text-text-secondary">
              Sentimen akhir
            </span>
            <div className="flex flex-wrap gap-2">
              {["Positif", "Negatif", "Netral", "Campuran"].map((s) => (
                <FilterChip
                  key={s}
                  active={selectedSentiment === s}
                  onClick={() => setSelectedSentiment(s)}
                >
                  {s}
                </FilterChip>
              ))}
            </div>
            <span className="text-[12px] text-text-secondary">Isu</span>
            <div>
              <FilterChip active>Organizational Service</FilterChip>
            </div>
            <span className="text-[12px] text-text-secondary">
              Alasan peninjauan
            </span>
            <p className="text-[12px] text-text-primary">
              Ada pujian transaksi dan keluhan CS dalam satu review.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button variant="primary" onClick={() => setSubView("saved")}>
                Simpan koreksi
              </Button>
              <Button variant="outline" onClick={() => setSubView("results")}>
                Lewati
              </Button>
            </div>
          </aside>
        </section>

        <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
          <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
            Koreksi ini mengubah label Negatif menjadi {selectedSentiment}.
            Hasil akhir akan menghitung ulang distribusi setelah penyimpanan.
          </p>
        </div>
      </>
    );
  }

  if (subView === "results") {
    return (
      <>
        <PageHeading
          title="10.000 review berhasil dilabeli"
          description="NusaPay · draf v4 · 620 review perlu ditinjau"
          action={
            <Button variant="primary" onClick={() => setSubView("review")}>
              Tinjau 620 review
            </Button>
          }
        />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Positif"
            value="5.400"
            detail="54% dari review diproses"
            tone="success"
          />
          <MetricCard
            label="Negatif"
            value="2.800"
            detail="28% dari review diproses"
            tone="danger"
          />
          <MetricCard
            label="Netral"
            value="1.100"
            detail="11% dari review diproses"
            tone="neutral"
          />
          <MetricCard
            label="Campuran"
            value="700"
            detail="7% dari review diproses"
            tone="purple"
          />
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <div className="flex flex-col gap-2">
              <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
                Cakupan data
              </h2>
              <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
                {
                  "10.500 masuk\n500 dibuang sebelum analisis\n10.000 diprediksi\n620 masuk antrean tinjauan"
                }
              </p>
              <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                620 merupakan bagian dari 10.000, bukan data tambahan.
              </p>
            </div>
            <div className="pt-2">
              <Link href="/evaluasi" className={buttonClasses("primary")}>
                Lihat evaluasi seluruh data
              </Link>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <div className="flex flex-col gap-2">
              <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
                Tinjau sebelum publikasi
              </h2>
              <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                Periksa label berkeyakinan rendah dan sampel lintas sentimen.
                Koreksi dicatat tanpa mengubah teks asli.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button variant="outline" onClick={() => setSubView("review")}>
                Tinjau label
              </Button>
              <Button variant="primary" onClick={() => setSubView("publish")}>
                Tinjau publikasi
              </Button>
            </div>
          </article>
        </section>

        <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
          <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
            Prediksi seluruh data bukan ukuran akurasi. Kinerja model memerlukan
            set uji dengan label acuan manusia.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeading
        title="Beri label pada 10.000 review"
        description="Dataset draf NusaPay · hasil otomatis akan ditinjau sebelum publikasi"
        action={
          <Button variant="primary" onClick={() => setSubView("results")}>
            Mulai pelabelan contoh
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_368px]">
        <article className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[24px] font-bold leading-[1.45] text-text-primary">
            Model sentimen v1.2
          </h2>
          <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
            {
              "Model klasifikasi terlatih · Input TF-IDF\nBahasa Indonesia · Sumber label: prediksi model"
            }
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip>Positif</FilterChip>
            <FilterChip>Negatif</FilterChip>
            <FilterChip>Netral</FilterChip>
            <FilterChip>Campuran</FilterChip>
          </div>
          <h3 className="pt-2 text-[20px] font-bold leading-[1.45] text-text-primary">
            Klasifikasi isu & topik
          </h3>
          <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
            Tahap terpisah memberi label Functional, Organizational Service, dan
            topik. Satu review dapat memiliki lebih dari satu label isu.
          </p>
          <div>
            <FilterChip active>Keyakinan rendah → antrean tinjauan</FilterChip>
          </div>
        </article>

        <aside className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-3">
            <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
              Ringkasan proses
            </h2>
            <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
              {
                "Input: 10.000 review\nData dibuang: 500\nModel: v1.2\nTF-IDF: vocabulary tersimpan\nStatus dataset: draf"
              }
            </p>
            <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
              Label acuan manusia untuk evaluasi model disimpan terpisah dari
              hasil prediksi.
            </p>
          </div>
          <div className="pt-2">
            <Link href="/evaluasi" className={buttonClasses("outline")}>
              Lihat evaluasi model
            </Link>
          </div>
        </aside>
      </section>

      <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
        <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
          Label otomatis adalah hasil prediksi. Review berkeyakinan rendah
          diprioritaskan untuk pemeriksaan manusia.
        </p>
      </div>
    </>
  );
}
