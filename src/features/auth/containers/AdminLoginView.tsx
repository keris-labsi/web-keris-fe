"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  getServerAdminSnapshot,
  readAdminSession,
  subscribeAdminSession,
} from "@/shared/lib/admin-auth";
import { writeStoredRole, type WorkspaceRole } from "@/shared/lib/role-storage";
import { getAccessToken } from "@/shared/services/api-client";
import { AuthField } from "../components/AuthField";
import { AuthRoleSelector } from "../components/AuthRoleSelector";
import {
  useAccountLoginMutation,
  useLoginMutation,
  useRegisterMutation,
} from "../hooks";
import type { RoleId } from "../types";

type AuthMode = "login" | "register";

const ROLE_TO_WORKSPACE: Record<RoleId, WorkspaceRole> = {
  "analyst-pm": "analyst",
  "customer-service": "cs",
  "admin-data": "admin",
};

const ROLE_DESTINATION: Record<RoleId, string> = {
  "analyst-pm": "/analisis",
  "customer-service": "/antrean-layanan",
  "admin-data": "/admin/dashboard",
};

export function AdminLoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const initialMode: AuthMode =
    searchParams.get("mode") === "register" ? "register" : "login";

  const safeNext =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : null;

  const session = useSyncExternalStore(
    subscribeAdminSession,
    readAdminSession,
    getServerAdminSnapshot,
  );

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [selectedRole, setSelectedRole] = useState<RoleId>("analyst-pm");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const adminLoginMutation = useLoginMutation();
  const accountLoginMutation = useAccountLoginMutation();
  const registerMutation = useRegisterMutation();

  useEffect(() => {
    if (session && getAccessToken()) {
      router.replace(safeNext ?? "/admin/dashboard");
    }
  }, [session, safeNext, router]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setValidationError(null);
    adminLoginMutation.reset();
    accountLoginMutation.reset();
    registerMutation.reset();
  }

  function getDestination(role: RoleId): string {
    if (safeNext && role === "admin-data") {
      return safeNext;
    }
    return ROLE_DESTINATION[role];
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (mode === "register") {
      const trimmedName = fullName.trim();
      if (
        !trimmedName ||
        !trimmedEmail ||
        !trimmedPassword ||
        !confirmPassword
      ) {
        setValidationError("Semua kolom wajib diisi.");
        return;
      }
      if (password !== confirmPassword) {
        setValidationError("Konfirmasi kata sandi tidak cocok.");
        return;
      }

      setValidationError(null);
      const [firstName, ...rest] = trimmedName.split(/\s+/);
      const lastName = rest.length > 0 ? rest.join(" ") : "-";
      const workspaceRole = ROLE_TO_WORKSPACE[selectedRole];
      const apiRole = workspaceRole === "admin" ? "admin" : "user";

      try {
        await registerMutation.mutateAsync({
          first_name: firstName,
          last_name: lastName,
          email: trimmedEmail,
          password,
          role: apiRole,
        });

        writeStoredRole(workspaceRole);
        if (selectedRole === "admin-data") {
          await adminLoginMutation.mutateAsync({
            email: trimmedEmail,
            password,
          });
        } else {
          await accountLoginMutation.mutateAsync({
            email: trimmedEmail,
            password,
          });
        }
        router.replace(getDestination(selectedRole));
      } catch {
        // Error state is handled via mutation error
      }
      return;
    }

    if (!trimmedEmail || !trimmedPassword) {
      setValidationError("Email dan kata sandi wajib diisi.");
      return;
    }

    setValidationError(null);
    const workspaceRole = ROLE_TO_WORKSPACE[selectedRole];

    try {
      if (selectedRole === "admin-data") {
        await adminLoginMutation.mutateAsync({
          email: trimmedEmail,
          password,
        });
      } else {
        await accountLoginMutation.mutateAsync({
          email: trimmedEmail,
          password,
        });
      }
      writeStoredRole(workspaceRole);
      router.replace(getDestination(selectedRole));
    } catch {
      // Error state is handled via mutation error
    }
  }

  const isPending =
    adminLoginMutation.isPending ||
    accountLoginMutation.isPending ||
    registerMutation.isPending;

  const mutationError =
    registerMutation.error ??
    adminLoginMutation.error ??
    accountLoginMutation.error;
  const errorMessage = validationError ?? mutationError?.message ?? null;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F6F8FA] font-sans lg:flex-row">
      {/* Left Brand Panel */}
      <aside className="relative flex w-full shrink-0 flex-col justify-center overflow-hidden bg-[#006F99] px-8 py-12 lg:min-h-screen lg:w-[536px] lg:px-[56px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[65px] left-[390px] h-[180px] w-[180px] rounded-full bg-white/[0.075]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[662px] left-[328px] hidden h-[250px] w-[250px] rounded-full bg-white/[0.075] lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[754px] left-[360px] hidden h-[110px] w-[110px] rounded-full bg-white/[0.075] lg:block"
        />

        <div className="relative z-10 flex max-w-[390px] flex-col gap-4">
          <Link
            href="/"
            className="w-fit text-[36px] font-bold leading-[44px] text-white"
          >
            AppInsight
          </Link>
          <p className="text-[18px] font-normal leading-[28px] text-white">
            {mode === "login"
              ? "Analisis ulasan aplikasi, telusuri keluhan, dan pantau kualitas layanan."
              : "Satu ruang kerja untuk analisis ulasan, layanan pelanggan, dan pengelolaan data."}
          </p>
        </div>
      </aside>

      {/* Right Auth Panel */}
      <main className="flex flex-1 items-center justify-center bg-white px-6 py-12 sm:px-[52px] sm:py-[48px]">
        <div className="flex w-full max-w-[492px] flex-col gap-6">
          <div className="flex flex-col gap-[6px]">
            <h1 className="text-[30px] font-bold leading-[38px] text-[#1F2429]">
              {mode === "login" ? "Selamat datang kembali" : "Buat akun baru"}
            </h1>
            <p className="text-[14px] font-normal leading-[1.45] text-[#4B5C71]">
              {mode === "login"
                ? "Masuk dengan akun dan peran yang sudah diberikan kepadamu."
                : "Lengkapi data akun dan pilih peran awal."}
            </p>
          </div>

          <AuthRoleSelector
            selectedRole={selectedRole}
            onSelect={setSelectedRole}
          />

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              {mode === "register" ? (
                <AuthField
                  id="register-name"
                  label="Nama lengkap"
                  value={fullName}
                  onChange={setFullName}
                  placeholder="Masukkan nama lengkap"
                  autoComplete="name"
                />
              ) : null}

              <AuthField
                id="auth-email"
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="nama@email.com"
                autoComplete="email"
              />

              <AuthField
                id="auth-password"
                label="Kata sandi"
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="Masukkan kata sandi"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
              />

              {mode === "register" ? (
                <AuthField
                  id="register-confirm-password"
                  label="Konfirmasi kata sandi"
                  type="password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Ulangi kata sandi"
                  autoComplete="new-password"
                />
              ) : (
                <div className="flex justify-end">
                  <Link
                    href="/login"
                    className="text-[12px] font-bold text-[#057D9E] hover:underline"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>
              )}

              {errorMessage ? (
                <p className="rounded-[8px] border border-danger/30 bg-danger-soft px-3.5 py-2 text-[13px] text-danger">
                  {errorMessage}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col items-center gap-5">
              <button
                type="submit"
                disabled={isPending}
                className="flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[8px] bg-[#006F99] px-4 text-[14px] font-medium leading-[1.45] text-white transition-colors hover:bg-[#00597D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending
                  ? mode === "login"
                    ? "Memverifikasi..."
                    : "Mendaftarkan..."
                  : mode === "login"
                    ? "Masuk"
                    : "Daftar dan masuk"}
              </button>

              <div className="flex items-center justify-center gap-2 text-[14px] font-medium leading-[20px]">
                <span className="text-[#7A858F]">
                  {mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    switchMode(mode === "login" ? "register" : "login")
                  }
                  className="cursor-pointer text-[#057D9E] hover:underline"
                >
                  {mode === "login" ? "Daftar sekarang" : "Masuk sekarang"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
