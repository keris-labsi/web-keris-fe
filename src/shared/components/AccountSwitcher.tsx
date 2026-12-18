"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLogoutMutation } from "@/features/auth/hooks";
import { writeStoredRole, type WorkspaceRole } from "@/shared/lib/role-storage";

type AccountOption = {
  role: WorkspaceRole;
  label: string;
  description: string;
  href: string;
};

const ACCOUNT_OPTIONS: AccountOption[] = [
  {
    role: "analyst",
    label: "Analyst / PM",
    description: "Aplikasi, insight, evaluasi & rekomendasi",
    href: "/analisis",
  },
  {
    role: "cs",
    label: "Customer Service",
    description: "Antrean layanan & tinjauan feedback",
    href: "/antrean-layanan",
  },
  {
    role: "admin",
    label: "Admin Data",
    description: "Dataset, impor CSV, preprocessing & pelabelan",
    href: "/admin/dataset",
  },
];

const ROLE_INITIALS: Record<WorkspaceRole, string> = {
  analyst: "AP",
  cs: "CS",
  admin: "AD",
};

type AccountSwitcherProps = {
  activeRole: WorkspaceRole;
  displayLabel: string;
};

export function AccountSwitcher({
  activeRole,
  displayLabel,
}: AccountSwitcherProps) {
  const router = useRouter();
  const logoutMutation = useLogoutMutation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleSelect(option: AccountOption) {
    writeStoredRole(option.role);
    setOpen(false);
    router.push(option.href);
  }

  async function handleLogout() {
    setOpen(false);
    await logoutMutation.mutateAsync().catch(() => undefined);
    router.push("/login");
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-[10px] rounded-[12px] border border-[#D6DEE8] bg-white px-[12px] py-[7px] transition-colors hover:border-[#84BED6] hover:bg-[#F6F8FA]"
      >
        <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#DDF1FA] text-[12px] font-medium leading-[17px] text-[#006F99]">
          {ROLE_INITIALS[activeRole]}
        </span>
        <span className="text-[14px] font-medium leading-[20px] text-[#192334]">
          {displayLabel}
        </span>
        <span className="flex h-3 w-3 items-center justify-center">
          <svg
            width="10"
            height="5"
            viewBox="0 0 10 5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={`text-[#4B5C71] transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path
              d="M0.825 0.825L4.825 4.175L8.825 0.825"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Ubah akun"
          className="absolute right-0 z-50 mt-2 w-64 rounded-[12px] border border-border bg-surface p-2 shadow-[var(--shadow-card)]"
        >
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
            Ubah akun workspace
          </p>
          <div className="flex flex-col gap-1">
            {ACCOUNT_OPTIONS.map((option) => {
              const isSelected = option.role === activeRole;
              return (
                <button
                  key={option.role}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(option)}
                  className={
                    isSelected
                      ? "flex w-full cursor-pointer flex-col items-start rounded-lg bg-brand-soft px-3 py-2 text-left"
                      : "flex w-full cursor-pointer flex-col items-start rounded-lg px-3 py-2 text-left transition-colors hover:bg-canvas"
                  }
                >
                  <span className="flex w-full items-center justify-between text-[13px] font-medium text-text-primary">
                    {option.label}
                    {isSelected ? (
                      <span className="text-[11px] font-semibold text-brand">
                        Aktif
                      </span>
                    ) : null}
                  </span>
                  <span className="text-[11px] font-normal text-text-secondary">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="my-1.5 border-t border-border" />
          <Link
            href="/"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-[12px] font-medium text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary"
          >
            Halaman Publik
          </Link>
          <button
            type="button"
            role="menuitem"
            disabled={logoutMutation.isPending}
            onClick={() => void handleLogout()}
            className="mt-0.5 flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-[12px] font-semibold text-danger transition-colors hover:bg-danger-soft disabled:opacity-60"
          >
            {logoutMutation.isPending ? "Keluar..." : "Keluar"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
