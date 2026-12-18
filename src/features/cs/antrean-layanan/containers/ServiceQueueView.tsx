"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeading } from "@/shared/components/PageHeading";
import { buttonClasses, Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { MetricCard } from "@/shared/components/ui/MetricCard";
import { CS_QUEUE_ITEMS } from "../constants";
import type { ServiceQueueItem } from "../types";

type CsSubView = "queue" | "review" | "saved";

export function ServiceQueueView() {
  const [subView, setSubView] = useState<CsSubView>("queue");
  const [items, setItems] = useState<ServiceQueueItem[]>(CS_QUEUE_ITEMS);
  const [selectedId, setSelectedId] = useState<string>(CS_QUEUE_ITEMS[0].id);
  const [onlyUnreviewed, setOnlyUnreviewed] = useState(true);
  const [internalNote, setInternalNote] = useState(
    CS_QUEUE_ITEMS[0].defaultNote,
  );

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) ?? items[0],
    [items, selectedId],
  );

  const visibleItems = useMemo(() => {
    if (!onlyUnreviewed) return items;
    return items.filter((item) => item.status !== "Ditinjau");
  }, [items, onlyUnreviewed]);

  function openReview(item: ServiceQueueItem) {
    setSelectedId(item.id);
    setInternalNote(item.defaultNote);
    setSubView("review");
  }

  function handleSaveReview() {
    setItems((prev) =>
      prev.map((item) =>
        item.id === selectedItem.id ? { ...item, status: "Ditinjau" } : item,
      ),
    );
    setSubView("saved");
  }

  if (subView === "saved") {
    return (
      <>
        <PageHeading
          title="Tinjauan berhasil disimpan"
          description={`Review ${selectedItem.id} kini berstatus ditinjau.`}
          action={
            <Button variant="outline" onClick={() => setSubView("queue")}>
              Kembali ke antrean
            </Button>
          }
        />

        <div className="rounded-[12px] border-l-4 border-success bg-success-soft px-5 py-4">
          <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
            Catatan ini hanya untuk tim internal. Tidak ada pesan yang dikirim
            ke pengguna.
          </p>
        </div>

        <section className="flex flex-col items-start gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[24px] font-bold leading-[1.45] text-text-primary">
            Lanjutkan ke review berikutnya
          </h2>
          <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
            Gunakan antrean untuk memantau feedback pelayanan.
          </p>
          <Button variant="primary" onClick={() => setSubView("queue")}>
            Buka antrean layanan
          </Button>
        </section>
      </>
    );
  }

  if (subView === "review") {
    return (
      <>
        <PageHeading
          title="Tinjau feedback pelayanan"
          description={`${selectedItem.id} · label multi-kategori`}
          action={
            <Button variant="outline" onClick={() => setSubView("queue")}>
              Kembali ke antrean
            </Button>
          }
        />

        <section className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <p className="text-[24px] font-bold leading-[1.45] text-text-primary">
            {selectedItem.fullText}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {selectedItem.tags.map((tag, index) => (
              <FilterChip key={tag} active={index > 0}>
                {tag}
              </FilterChip>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
            Catatan internal
          </h2>
          <textarea
            value={internalNote}
            onChange={(e) => setInternalNote(e.target.value)}
            rows={3}
            className="w-full rounded-[12px] border border-border bg-canvas p-4 text-[13px] font-normal leading-[1.45] text-text-primary outline-none focus:border-brand"
          />
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip active>Status: ditinjau</FilterChip>
            <FilterChip>Pemilik: tim layanan</FilterChip>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={handleSaveReview}>
              Simpan tinjauan
            </Button>
            <Button variant="outline" onClick={() => setSubView("queue")}>
              Batal
            </Button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeading
        title="Prioritaskan keluhan pelayanan"
        description="Organizational Service · NusaPay · November 2026"
        action={
          <Link href="/rekomendasi" className={buttonClasses("primary")}>
            Baca panduan layanan
          </Link>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Review terkait layanan"
          value="1.000"
          detail="Basis: review negatif"
          tone="brand"
        />
        <MetricCard
          label="Respons CS lambat"
          value="480"
          detail="Topik prioritas"
          tone="brand"
        />
        <MetricCard
          label="Dua kategori masalah"
          value="300"
          detail="Butuh koordinasi produk"
          tone="brand"
        />
        <MetricCard
          label="Belum ditinjau"
          value="120"
          detail="Antrean simulasi"
          tone="neutral"
        />
      </section>

      <section className="flex flex-wrap items-center gap-2">
        <FilterChip active>Organizational Service</FilterChip>
        <FilterChip
          active={onlyUnreviewed}
          onClick={() => setOnlyUnreviewed(true)}
        >
          Belum ditinjau
        </FilterChip>
        <FilterChip
          active={!onlyUnreviewed}
          onClick={() => setOnlyUnreviewed(false)}
        >
          Semua status
        </FilterChip>
      </section>

      <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                <th className="px-4 py-3">Review</th>
                <th className="px-4 py-3">Topik</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[14px] text-text-primary">
              {visibleItems.map((item) => (
                <tr key={item.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3">{item.summary}</td>
                  <td className="px-4 py-3">{item.topic}</td>
                  <td className="px-4 py-3">{item.status}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openReview(item)}
                      className="cursor-pointer font-medium text-brand hover:underline"
                    >
                      Tinjau
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={() => openReview(items[0])}>
          Tinjau review terpilih
        </Button>
        <Link href="/rekomendasi" className={buttonClasses("outline")}>
          Rekomendasi layanan
        </Link>
      </section>

      <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
        Antrean ini untuk meninjau feedback. Membalas pengguna memerlukan kanal
        layanan terpisah.
      </p>
    </>
  );
}
