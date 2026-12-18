"use client";

import { useImportsQuery } from "@/shared/api/imports/hooks";

type DatasetStatusCardProps = {
  className?: string;
};

function formatLastImportWib(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);

  return `${formatted} WIB`;
}

export function DatasetStatusCard({
  className = "w-[196px] gap-2 p-4",
}: DatasetStatusCardProps) {
  const importsQuery = useImportsQuery({ limit: 1 });
  const latestImport = importsQuery.data?.[0];

  let statusText = "Belum ada impor";
  if (importsQuery.isLoading) {
    statusText = "Memuat...";
  } else if (importsQuery.isError) {
    statusText = "Gagal memuat";
  } else if (latestImport) {
    const timestamp = latestImport.finished_at ?? latestImport.created_at;
    statusText = timestamp ? formatLastImportWib(timestamp) : "-";
  }

  return (
    <div
      className={`flex flex-col rounded-[12px] border border-border bg-brand-soft ${className}`}
    >
      <span className="text-[12px] font-semibold leading-[1.45] text-text-primary">
        Status dataset
      </span>
      <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
        {`Impor terakhir\n${statusText}`}
      </p>
    </div>
  );
}
