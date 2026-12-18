"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import filkomLogo from "@/assets/filkom-logo.png";
import {
  getServerRoleSnapshot,
  readStoredRole,
  subscribeRole,
  type WorkspaceRole,
} from "@/shared/lib/role-storage";
import { AccountSwitcher } from "./AccountSwitcher";
import { DatasetStatusCard } from "./DatasetStatusCard";
import { SidebarNavIcon, type SidebarIconName } from "./SidebarNavIcon";

export type { WorkspaceRole };

export type NavKey =
  | "apps"
  | "ai-mode"
  | "analytics"
  | "reviews"
  | "evaluation"
  | "recommendations"
  | "cs-queue"
  | "admin-dataset"
  | "admin-upload"
  | "admin-preprocess"
  | "admin-labeling"
  | "admin-kamus-data"
  | "admin-audit";

type NavItemConfig = {
  key: NavKey;
  label: string;
  href: string;
  icon: SidebarIconName;
};

const ROLE_NAV_ITEMS: Record<WorkspaceRole, NavItemConfig[]> = {
  analyst: [
    {
      key: "apps",
      label: "Semua aplikasi",
      href: "/analyst/apps",
      icon: "apps",
    },
    { key: "ai-mode", label: "AI mode", href: "/ai-mode", icon: "ai-mode" },
    {
      key: "analytics",
      label: "Analisis aplikasi",
      href: "/analisis",
      icon: "analytics",
    },
    {
      key: "reviews",
      label: "Review explorer",
      href: "/reviews",
      icon: "reviews",
    },
    {
      key: "evaluation",
      label: "Evaluasi data",
      href: "/evaluasi",
      icon: "evaluation",
    },
    {
      key: "recommendations",
      label: "Rekomendasi",
      href: "/rekomendasi",
      icon: "recommendations",
    },
  ],
  cs: [
    {
      key: "apps",
      label: "Semua aplikasi",
      href: "/analyst/apps",
      icon: "apps",
    },
    { key: "ai-mode", label: "AI mode", href: "/ai-mode", icon: "ai-mode" },
    {
      key: "analytics",
      label: "Analisis aplikasi",
      href: "/analisis",
      icon: "analytics",
    },
    {
      key: "reviews",
      label: "Review explorer",
      href: "/reviews",
      icon: "reviews",
    },
    {
      key: "evaluation",
      label: "Evaluasi data",
      href: "/evaluasi",
      icon: "evaluation",
    },
    {
      key: "cs-queue",
      label: "Antrean layanan",
      href: "/antrean-layanan",
      icon: "cs-queue",
    },
  ],
  admin: [
    {
      key: "admin-dataset",
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: "data",
    },
    { key: "apps", label: "Aplikasi", href: "/admin/apps", icon: "apps" },
    {
      key: "admin-upload",
      label: "Imports",
      href: "/admin/imports",
      icon: "upload",
    },
    {
      key: "admin-kamus-data",
      label: "Kamus data",
      href: "/admin/kamus-data",
      icon: "kamus-data",
    },
    {
      key: "admin-audit",
      label: "Log aktivitas",
      href: "/a/log",
      icon: "log",
    },
  ],
};

const DEFAULT_ROLE_LABEL: Record<WorkspaceRole, string> = {
  analyst: "Analyst / PM",
  cs: "Customer Service",
  admin: "Admin Data",
};

type WorkspaceShellProps = {
  breadcrumb: string;
  activeNav?: NavKey;
  role?: WorkspaceRole;
  userLabel?: string;
  children: ReactNode;
};

export function WorkspaceShell({
  breadcrumb,
  activeNav = "apps",
  role,
  userLabel,
  children,
}: WorkspaceShellProps) {
  const storedRole = useSyncExternalStore(
    subscribeRole,
    readStoredRole,
    getServerRoleSnapshot,
  );

  const activeRole = role ?? storedRole;
  const navItems = ROLE_NAV_ITEMS[activeRole];
  const displayUserLabel = userLabel ?? DEFAULT_ROLE_LABEL[activeRole];

  return (
    <div className="flex min-h-screen w-full bg-canvas">
      <aside className="hidden w-[240px] shrink-0 flex-col gap-3 border-r border-border bg-surface p-5 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:overflow-y-auto">
        <Link href="/" className="flex flex-col gap-3">
          <Image
            src={filkomLogo}
            alt="FILKOM UB"
            width={160}
            height={64}
            priority
            className="h-16 w-40 object-contain object-left"
          />
          <div className="flex flex-col gap-0.5">
            <span className="text-[21px] font-bold leading-[1.45] text-text-primary">
              AppInsight
            </span>
            <span className="text-[12px] font-normal leading-[1.45] text-text-secondary">
              Review intelligence
            </span>
          </div>
        </Link>

        <nav
          aria-label="Main navigation"
          className="mt-2 flex w-full flex-col gap-2"
        >
          {navItems.map((item) => {
            const isActive = item.key === activeNav;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "flex items-center gap-3 rounded-lg border-l-4 border-brand bg-brand-soft p-3 text-[14px] font-medium leading-[1.45] text-brand"
                    : "flex items-center gap-3 rounded-lg p-3 text-[14px] font-medium leading-[1.45] text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary"
                }
              >
                <SidebarNavIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        <DatasetStatusCard className="w-full gap-2 p-4" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-[240px]">
        <header className="flex h-[72px] items-center justify-between border-b border-[#D6DEE8] bg-white px-5 lg:px-[40px]">
          <p className="text-[14px] font-normal leading-[1.45] text-[#4B5C71]">
            {breadcrumb}
          </p>
          <AccountSwitcher
            activeRole={activeRole}
            displayLabel={displayUserLabel}
          />
        </header>

        <main className="flex flex-1 flex-col gap-6 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
