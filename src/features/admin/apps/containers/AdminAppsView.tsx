"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AppLogo } from "@/shared/components/AppLogo";
import { PageHeading } from "@/shared/components/PageHeading";
import { Button } from "@/shared/components/ui/Button";
import { MetricCard } from "@/shared/components/ui/MetricCard";
import {
  useAppsQuery,
  useCategoriesQuery,
  useCreateAppMutation,
  useCreateCategoryMutation,
  useDeleteAppMutation,
  useUpdateAppMutation,
} from "@/shared/api/apps/hooks";
import type { BackendApp } from "@/shared/api/apps/types";

export function AdminAppsView() {
  const appsQuery = useAppsQuery();
  const categoriesQuery = useCategoriesQuery();
  const createAppMutation = useCreateAppMutation();
  const updateAppMutation = useUpdateAppMutation();
  const deleteAppMutation = useDeleteAppMutation();
  const createCategoryMutation = useCreateCategoryMutation();

  const [appName, setAppName] = useState("");
  const [playStoreId, setPlayStoreId] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [appFormError, setAppFormError] = useState<string | null>(null);
  const [appFormSuccess, setAppFormSuccess] = useState<string | null>(null);

  const [categoryName, setCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const [editingApp, setEditingApp] = useState<BackendApp | null>(null);
  const [editName, setEditName] = useState("");
  const [editPlayStoreId, setEditPlayStoreId] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const apps = appsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const effectiveCategoryId = selectedCategoryId || categories[0]?.id || "";

  async function handleCreateCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = categoryName.trim();
    if (!trimmed) {
      setCategoryError("Nama kategori wajib diisi.");
      return;
    }
    setCategoryError(null);
    try {
      const created = await createCategoryMutation.mutateAsync({
        name: trimmed,
      });
      setCategoryName("");
      if (created?.id) {
        setSelectedCategoryId(created.id);
      }
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Gagal menambah kategori.",
      );
    }
  }

  async function handleCreateApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = appName.trim();
    const trimmedStoreId = playStoreId.trim();
    if (!trimmedName || !trimmedStoreId || !effectiveCategoryId) {
      setAppFormError(
        "Nama aplikasi, Play Store ID, dan kategori wajib diisi.",
      );
      return;
    }
    setAppFormError(null);
    setAppFormSuccess(null);

    try {
      await createAppMutation.mutateAsync([
        {
          name: trimmedName,
          play_store_id: trimmedStoreId,
          category: effectiveCategoryId,
        },
      ]);
      setAppName("");
      setPlayStoreId("");
      setAppFormSuccess(`Aplikasi "${trimmedName}" berhasil ditambahkan.`);
    } catch (err) {
      setAppFormError(
        err instanceof Error ? err.message : "Gagal menambahkan aplikasi.",
      );
    }
  }

  function startEditing(app: BackendApp) {
    const matchedCat = categories.find((cat) => cat.name === app.category);
    setEditingApp(app);
    setEditName(app.name);
    setEditPlayStoreId(app.play_store_id);
    setEditCategoryId(matchedCat?.id ?? "");
  }

  async function handleUpdateApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingApp) return;

    const trimmedName = editName.trim();
    const trimmedPlayStoreId = editPlayStoreId.trim();
    if (!trimmedName && !trimmedPlayStoreId && !editCategoryId) {
      return;
    }

    try {
      await updateAppMutation.mutateAsync({
        appId: editingApp.id,
        name: trimmedName || undefined,
        play_store_id: trimmedPlayStoreId || undefined,
        category: editCategoryId || undefined,
      });
      setEditingApp(null);
    } catch {
      // Handled by updateAppMutation.error
    }
  }

  async function handleDeleteApp(appId: string) {
    setDeleteError(null);
    try {
      await deleteAppMutation.mutateAsync(appId);
      setConfirmDeleteId(null);
      if (editingApp?.id === appId) {
        setEditingApp(null);
      }
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Gagal menghapus aplikasi.",
      );
    }
  }

  return (
    <>
      <PageHeading
        title="Aplikasi"
        description="Kelola daftar aplikasi terdaftar, kategori, dan tambahkan aplikasi baru ke sistem."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard
          label="Aplikasi"
          value={appsQuery.isLoading ? "..." : String(apps.length)}
          detail="Total aplikasi terpantau"
          tone="brand"
        />
        <MetricCard
          label="Kategori"
          value={categoriesQuery.isLoading ? "..." : String(categories.length)}
          detail="Kategori aplikasi aktif"
          tone="neutral"
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form
          onSubmit={handleCreateApp}
          className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
        >
          <h2 className="text-[16px] font-semibold text-text-primary">
            Tambah Aplikasi Baru
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Nama aplikasi (mis. KERIS App)"
              className="h-[40px] rounded-lg border border-border bg-canvas px-3 text-[14px] text-text-primary outline-none focus:border-brand focus:bg-surface"
            />
            <input
              type="text"
              value={playStoreId}
              onChange={(e) => setPlayStoreId(e.target.value)}
              placeholder="Play Store ID (mis. com.keris.app)"
              className="h-[40px] rounded-lg border border-border bg-canvas px-3 text-[14px] text-text-primary outline-none focus:border-brand focus:bg-surface"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={effectiveCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="h-[40px] flex-1 rounded-lg border border-border bg-canvas px-3 text-[14px] text-text-primary outline-none focus:border-brand focus:bg-surface"
            >
              {categories.length === 0 ? (
                <option value="">Belum ada kategori</option>
              ) : (
                categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
            <Button type="submit" disabled={createAppMutation.isPending}>
              {createAppMutation.isPending ? "Menyimpan..." : "Tambah Aplikasi"}
            </Button>
          </div>
          {appFormError ? (
            <p className="text-[13px] text-danger">{appFormError}</p>
          ) : null}
          {appFormSuccess ? (
            <p className="text-[13px] text-success">{appFormSuccess}</p>
          ) : null}
        </form>

        <form
          onSubmit={handleCreateCategory}
          className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
        >
          <h2 className="text-[16px] font-semibold text-text-primary">
            Tambah Kategori
          </h2>
          <p className="text-[13px] text-text-secondary">
            Tambahkan kategori baru sebelum mendaftarkan aplikasi dengan
            kategori tersebut.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Nama kategori (mis. Keuangan)"
              className="h-[40px] flex-1 rounded-lg border border-border bg-canvas px-3 text-[14px] text-text-primary outline-none focus:border-brand focus:bg-surface"
            />
            <Button
              type="submit"
              variant="outline"
              disabled={createCategoryMutation.isPending}
            >
              {createCategoryMutation.isPending
                ? "Menyimpan..."
                : "Tambah Kategori"}
            </Button>
          </div>
          {categoryError ? (
            <p className="text-[13px] text-danger">{categoryError}</p>
          ) : null}
        </form>
      </section>

      {editingApp ? (
        <form
          onSubmit={handleUpdateApp}
          className="flex flex-col gap-3 rounded-[12px] border border-brand/40 bg-brand-soft/40 p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-text-primary">
              Ubah Aplikasi: {editingApp.name}
            </h2>
            <button
              type="button"
              onClick={() => setEditingApp(null)}
              className="text-[12px] font-medium text-text-secondary hover:text-text-primary"
            >
              Batal
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Nama aplikasi"
              className="h-[40px] rounded-lg border border-border bg-surface px-3 text-[14px] text-text-primary outline-none focus:border-brand"
            />
            <input
              type="text"
              value={editPlayStoreId}
              onChange={(e) => setEditPlayStoreId(e.target.value)}
              placeholder="Play Store ID"
              className="h-[40px] rounded-lg border border-border bg-surface px-3 text-[14px] text-text-primary outline-none focus:border-brand"
            />
            <select
              value={editCategoryId}
              onChange={(e) => setEditCategoryId(e.target.value)}
              className="h-[40px] rounded-lg border border-border bg-surface px-3 text-[14px] text-text-primary outline-none focus:border-brand"
            >
              <option value="">Pertahankan kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <Button type="submit" disabled={updateAppMutation.isPending}>
              {updateAppMutation.isPending
                ? "Menyimpan..."
                : "Simpan Perubahan"}
            </Button>
          </div>
          {updateAppMutation.error ? (
            <p className="text-[13px] text-danger">
              {updateAppMutation.error.message}
            </p>
          ) : null}
        </form>
      ) : null}

      {appsQuery.isLoading ? (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-[12px] border border-border bg-surface"
            />
          ))}
        </section>
      ) : appsQuery.isError ? (
        <section className="rounded-[12px] border border-danger/30 bg-danger-soft p-5">
          <p className="text-[14px] text-danger">
            {appsQuery.error instanceof Error
              ? appsQuery.error.message
              : "Gagal memuat daftar aplikasi."}
          </p>
        </section>
      ) : apps.length === 0 ? (
        <section className="rounded-[12px] border border-border bg-surface p-6 text-center text-[14px] text-text-secondary">
          Belum ada aplikasi terdaftar. Gunakan formulir di atas untuk
          menambahkan aplikasi.
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {apps.map((app) => (
            <article
              key={app.id}
              className="flex items-start gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]"
            >
              <AppLogo
                slug={app.id}
                name={app.name}
                playStoreId={app.play_store_id}
                size="md"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[16px] font-semibold text-text-primary">
                      {app.name}
                    </h2>
                    <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                      {app.category || "Tanpa kategori"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditing(app)}
                      className="cursor-pointer rounded-md border border-border bg-canvas px-2.5 py-0.5 text-[12px] font-medium text-text-secondary hover:border-brand hover:text-brand"
                    >
                      Ubah
                    </button>
                    {confirmDeleteId === app.id ? (
                      <>
                        <button
                          type="button"
                          disabled={deleteAppMutation.isPending}
                          onClick={() => void handleDeleteApp(app.id)}
                          className="cursor-pointer rounded-md border border-danger/40 bg-danger-soft px-2.5 py-0.5 text-[12px] font-medium text-danger hover:bg-danger hover:text-white disabled:opacity-60"
                        >
                          {deleteAppMutation.isPending
                            ? "Menghapus..."
                            : "Konfirmasi"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            setDeleteError(null);
                          }}
                          className="cursor-pointer rounded-md border border-border bg-canvas px-2 py-0.5 text-[12px] font-medium text-text-secondary hover:text-text-primary"
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(app.id);
                          setDeleteError(null);
                        }}
                        className="cursor-pointer rounded-md border border-border bg-canvas px-2.5 py-0.5 text-[12px] font-medium text-danger hover:border-danger/40 hover:bg-danger-soft"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>

                {confirmDeleteId === app.id && deleteError ? (
                  <p className="text-[12px] text-danger">{deleteError}</p>
                ) : null}

                <p className="truncate text-[13px] text-text-secondary">
                  Play Store ID: {app.play_store_id}
                </p>

                <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-[12px] font-medium text-text-secondary">
                    Platform: Android
                  </span>
                  <Link
                    href={`/apps/${app.id}`}
                    className="text-[12px] font-semibold text-brand hover:underline"
                  >
                    Lihat analitik publik
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
