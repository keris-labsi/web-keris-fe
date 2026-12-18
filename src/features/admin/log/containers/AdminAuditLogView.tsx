"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeading } from "@/shared/components/PageHeading";
import { buttonClasses } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { AUDIT_LOG_ROWS, DISCARDED_DATA_ROWS } from "../../constants";

export function AdminAuditLogView() {
  const [tab, setTab] = useState<"activity" | "discarded">("activity");

  return (
    <>
      <PageHeading
        title="Jejak perubahan dataset"
        description="Telusuri siapa mengubah data, konfigurasi, dan label."
        action={
          <Link href="/admin/apps" className={buttonClasses("primary")}>
            Kembali ke aplikasi
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <FilterChip
          active={tab === "activity"}
          onClick={() => setTab("activity")}
        >
          Log aktivitas
        </FilterChip>
        <FilterChip
          active={tab === "discarded"}
          onClick={() => setTab("discarded")}
        >
          Log data dibuang
        </FilterChip>
      </div>

      {tab === "activity" ? (
        <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                  <th className="px-4 py-3">Waktu WIB</th>
                  <th className="px-4 py-3">Aktivitas</th>
                  <th className="px-4 py-3">Pelaku</th>
                  <th className="px-4 py-3">Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[14px] text-text-primary">
                {AUDIT_LOG_ROWS.map((row) => (
                  <tr
                    key={`${row.timeWib}-${row.activity}`}
                    className="hover:bg-canvas/60"
                  >
                    <td className="px-4 py-3">{row.timeWib}</td>
                    <td className="px-4 py-3">{row.activity}</td>
                    <td className="px-4 py-3">{row.actor}</td>
                    <td className="px-4 py-3">{row.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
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
      )}

      <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
        <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
          Teks asli, alasan pembuangan, label awal, dan koreksi disimpan untuk
          penelusuran.
        </p>
      </div>
    </>
  );
}
