"use client";

import Link from "next/link";
import { useState } from "react";
import { useLogQuery, useLogsQuery } from "@/shared/api/logs/hooks";
import { PageHeading } from "@/shared/components/PageHeading";
import { Button, buttonClasses } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { DISCARDED_DATA_ROWS } from "../../constants";

function formatTimestampWib(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export function AdminAuditLogView() {
  const [tab, setTab] = useState<"activity" | "discarded">("activity");
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const logsQuery = useLogsQuery({ enabled: tab === "activity" });
  const logDetailQuery = useLogQuery(selectedLogId ?? undefined);
  const logs = logsQuery.data ?? [];

  return (
    <>
      <PageHeading
        title="Jejak perubahan dataset"
        description="Telusuri log sistem, perubahan data, konfigurasi, dan label."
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
        <div className="space-y-4">
          <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                    <th className="px-4 py-3">Waktu WIB</th>
                    <th className="px-4 py-3">Layanan</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Pesan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-[14px] text-text-primary">
                  {logsQuery.isLoading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-text-secondary"
                      >
                        Memuat log...
                      </td>
                    </tr>
                  ) : logsQuery.isError ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-danger"
                      >
                        {logsQuery.error instanceof Error
                          ? logsQuery.error.message
                          : "Gagal memuat log."}
                      </td>
                    </tr>
                  ) : logs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-text-secondary"
                      >
                        Belum ada log tercatat.
                      </td>
                    </tr>
                  ) : (
                    logs.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedLogId(row.id)}
                        className={`cursor-pointer hover:bg-canvas/60 ${
                          selectedLogId === row.id ? "bg-brand-soft/60" : ""
                        }`}
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          {formatTimestampWib(row.timestamp)}
                        </td>
                        <td className="px-4 py-3 font-medium">{row.service}</td>
                        <td className="px-4 py-3 uppercase">{row.level}</td>
                        <td className="px-4 py-3">{row.message}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {selectedLogId ? (
            <section className="rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-text-primary">
                  Detail log
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedLogId(null)}
                >
                  Tutup
                </Button>
              </div>
              {logDetailQuery.isLoading ? (
                <p className="text-[14px] text-text-secondary">
                  Memuat detail log...
                </p>
              ) : logDetailQuery.isError ? (
                <p className="text-[14px] text-danger">
                  {logDetailQuery.error instanceof Error
                    ? logDetailQuery.error.message
                    : "Gagal memuat detail log."}
                </p>
              ) : logDetailQuery.data ? (
                <dl className="grid grid-cols-1 gap-3 text-[14px] sm:grid-cols-2">
                  <div>
                    <dt className="text-text-secondary">ID</dt>
                    <dd className="font-mono text-text-primary">
                      {logDetailQuery.data.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-secondary">Waktu WIB</dt>
                    <dd className="text-text-primary">
                      {formatTimestampWib(logDetailQuery.data.timestamp)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-secondary">Layanan</dt>
                    <dd className="text-text-primary">
                      {logDetailQuery.data.service}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-text-secondary">Level</dt>
                    <dd className="uppercase text-text-primary">
                      {logDetailQuery.data.level}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-text-secondary">Pesan</dt>
                    <dd className="whitespace-pre-wrap text-text-primary">
                      {logDetailQuery.data.message}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </section>
          ) : null}
        </div>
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
