"use client";

import Link from "next/link";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { useAppsQuery } from "@/shared/api/apps/hooks";
import { useCreateImportMutation } from "@/shared/api/imports/hooks";
import type { BackendImport } from "@/shared/api/imports/types";
import { PageHeading } from "@/shared/components/PageHeading";
import { Button, buttonClasses } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { ApiClientError } from "@/shared/services/api-client";

type UploadSubView = "upload" | "template";

export function AdminUploadView() {
  const [subView, setSubView] = useState<UploadSubView>("upload");
  const [selectedAppId, setSelectedAppId] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [createdImport, setCreatedImport] = useState<BackendImport | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [missingColumns, setMissingColumns] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const appsQuery = useAppsQuery();
  const createImportMutation = useCreateImportMutation();

  const apps = appsQuery.data ?? [];
  const effectiveAppId = selectedAppId || apps[0]?.id || "";
  const activeApp = apps.find((a) => a.id === effectiveAppId) ?? null;

  function handleFileChange(file: File | null) {
    setSelectedFile(file);
    setCreatedImport(null);
    setErrorMessage(null);
    setMissingColumns([]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const dropped = event.dataTransfer.files?.[0] ?? null;
    if (dropped) {
      handleFileChange(dropped);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveAppId) {
      setErrorMessage("Pilih aplikasi tujuan terlebih dahulu.");
      return;
    }
    if (!selectedFile) {
      setErrorMessage("Pilih file CSV terlebih dahulu.");
      return;
    }

    setErrorMessage(null);
    setMissingColumns([]);
    setCreatedImport(null);

    try {
      const result = await createImportMutation.mutateAsync({
        appId: effectiveAppId,
        file: selectedFile,
      });
      setCreatedImport(result);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        if (Array.isArray(err.details)) {
          setMissingColumns(
            err.details.filter((v): v is string => typeof v === "string"),
          );
        }
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : "Gagal mengunggah file CSV.",
        );
      }
    }
  }

  if (subView === "template") {
    return (
      <>
        <PageHeading
          title="Template struktur CSV"
          description="Gunakan header kolom standar UTF-8 agar validasi backend berjalan otomatis."
          action={
            <Button variant="outline" onClick={() => setSubView("upload")}>
              Kembali ke impor
            </Button>
          }
        />

        <section className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
            Kolom wajib
          </h2>
          <p className="text-[13px] text-text-secondary">
            Format timestamp wajib:{" "}
            <code className="rounded bg-canvas px-1.5 py-0.5">
              YYYY-MM-DD HH:mm:ss
            </code>
          </p>
          <pre className="overflow-x-auto rounded-lg border border-border bg-canvas p-4 text-[13px] text-text-primary">
            {`reviewId,username,content,score,appVersion,timestamp,replyContent,thumbsUp\nrev-001,budi,"Aplikasi cepat dan mudah digunakan.",5,2.4.1,2026-11-01 10:30:00,"Terima kasih atas ulasannya!",3`}
          </pre>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeading
        title="Impor data review"
        description="Unggah CSV ulasan pengguna ke backend untuk validasi, pembersihan, dan pelabelan AI."
        action={
          <Link href="/admin/imports" className={buttonClasses("outline")}>
            Lihat riwayat impor
          </Link>
        }
      />

      <section className="flex flex-wrap items-center gap-2">
        <FilterChip active>1. Unggah CSV</FilterChip>
        <FilterChip>2. Validasi Header</FilterChip>
        <FilterChip>3. Pembersihan Data</FilterChip>
        <FilterChip>4. Pelabelan AI</FilterChip>
      </section>

      {createdImport ? (
        <div className="flex flex-col gap-2 rounded-[12px] border-l-4 border-success bg-success-soft px-5 py-4">
          <p className="text-[14px] font-semibold text-text-primary">
            Impor berhasil dijadwalkan ({createdImport.filename})
          </p>
          <p className="text-[13px] text-text-secondary">
            ID Job: {createdImport.id} · Status:{" "}
            <span className="font-semibold text-text-primary">
              {createdImport.status}
            </span>
          </p>
          <div className="pt-1">
            <Link
              href="/admin/imports"
              className="text-[13px] font-semibold text-brand hover:underline"
            >
              Pantau progres di halaman Imports →
            </Link>
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <div className="flex flex-col gap-1 rounded-[12px] border-l-4 border-danger bg-danger-soft px-5 py-4">
          <p className="text-[13px] font-semibold text-danger">
            {errorMessage}
          </p>
          {missingColumns.length > 0 ? (
            <p className="text-[12px] text-text-primary">
              Kolom yang kurang: {missingColumns.join(", ")}
            </p>
          ) : null}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_368px]"
      >
        <article className="flex flex-col gap-4 rounded-[12px] border border-border bg-brand-soft p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-1">
            <h2 className="text-[24px] font-bold leading-[1.45] text-text-primary">
              Unggah CSV review aplikasi
            </h2>
            <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
              Pilih satu file CSV UTF-8 dengan kolom wajib sesuai template.
            </p>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="flex flex-col items-start gap-3 rounded-[12px] border border-dashed border-brand bg-surface p-5"
          >
            <h3 className="text-[18px] font-bold leading-[1.45] text-brand">
              Tarik file ke sini atau pilih dari komputer
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              className="block w-full text-[13px] text-text-secondary file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:text-[13px] file:font-semibold file:text-brand hover:file:bg-brand/15"
            />
            {selectedFile ? (
              <p className="text-[12px] font-medium text-text-primary">
                File terpilih: {selectedFile.name} (
                {(selectedFile.size / 1024).toFixed(1)} KB)
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="submit"
              variant="primary"
              disabled={
                createImportMutation.isPending ||
                !selectedFile ||
                !effectiveAppId
              }
            >
              {createImportMutation.isPending
                ? "Mengunggah..."
                : "Unggah & Proses CSV"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSubView("template")}
            >
              Lihat template CSV
            </Button>
          </div>
        </article>

        <aside className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
            Target impor
          </h2>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="upload-target-app"
              className="text-[12px] font-medium text-text-secondary"
            >
              Aplikasi tujuan
            </label>
            <select
              id="upload-target-app"
              value={effectiveAppId}
              onChange={(e) => setSelectedAppId(e.target.value)}
              disabled={appsQuery.isLoading || apps.length === 0}
              className="h-[40px] rounded-lg border border-border bg-canvas px-3 text-[13px] text-text-primary focus:border-brand focus:outline-none"
            >
              {apps.length === 0 ? (
                <option value="">Belum ada aplikasi terdaftar</option>
              ) : (
                apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} ({app.play_store_id})
                  </option>
                ))
              )}
            </select>
          </div>

          {activeApp ? (
            <div className="flex flex-col gap-1 rounded-lg bg-canvas p-3 text-[12px]">
              <span className="font-semibold text-text-primary">
                {activeApp.name}
              </span>
              <span className="text-text-secondary">
                Kategori: {activeApp.category || "Umum"}
              </span>
              <span className="text-text-secondary">
                Play Store ID: {activeApp.play_store_id}
              </span>
            </div>
          ) : null}

          <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
            Backend akan memvalidasi header CSV, menyimpan file mentah, lalu
            menjalankan pipeline pembersihan dan klasifikasi AI secara asinkron.
          </p>
        </aside>
      </form>
    </>
  );
}
