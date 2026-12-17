"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import filkomLogo from "@/assets/filkom-logo.png";
import {
  getServerAdminSnapshot,
  readAdminSession,
  subscribeAdminSession,
} from "@/shared/lib/admin-auth";
import { AccountSwitcher } from "./AccountSwitcher";
import { AdminAuthGuard } from "./AdminAuthGuard";
import { DatasetStatusCard } from "./DatasetStatusCard";
import { SidebarNavIcon, type SidebarIconName } from "./SidebarNavIcon";

export type AdminNavKey =
  | "admin-dashboard"
  | "admin-apps"
  | "admin-imports"
  | "admin-kamus-data"
  | "admin-audit";

const ADMIN_NAV_ITEMS: {
  key: AdminNavKey;
  label: string;
  href: string;
  icon: SidebarIconName;
}[] = [
  {
    key: "admin-dashboard",
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: "data",
  },
  { key: "admin-apps", label: "Aplikasi", href: "/admin/apps", icon: "apps" },
  {
    key: "admin-imports",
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
];

type AdminShellProps = {
  breadcrumb: string;
  activeNav: AdminNavKey;
  children: ReactNode;
};

export function AdminShell({
  breadcrumb,
  activeNav,
  children,
}: AdminShellProps) {
  const session = useSyncExternalStore(
    subscribeAdminSession,
    readAdminSession,
    getServerAdminSnapshot,
  );

  return (
    <AdminAuthGuard>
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
                Admin Data Panel
              </span>
            </div>
          </Link>

          <nav
            aria-label="Admin navigation"
            className="mt-2 flex w-full flex-col gap-2"
          >
            {ADMIN_NAV_ITEMS.map((item) => {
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
          <header className="flex h-[72px] items-center justify-between gap-3 border-b border-[#D6DEE8] bg-white px-5 lg:px-[40px]">
            <p className="text-[14px] font-normal leading-[1.45] text-[#4B5C71]">
              {breadcrumb}
            </p>
            <AccountSwitcher
              activeRole="admin"
              displayLabel={session?.name ?? "Admin Data"}
            />
          </header>

          <nav
            aria-label="Mobile admin navigation"
            className="flex flex-wrap gap-2 border-b border-border bg-surface px-5 py-2.5 lg:hidden"
          >
            {ADMIN_NAV_ITEMS.map((item) => {
              const isActive = item.key === activeNav;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={
                    isActive
                      ? "rounded-lg bg-brand-soft px-3 py-1.5 text-[12px] font-semibold text-brand"
                      : "rounded-lg px-3 py-1.5 text-[12px] font-medium text-text-secondary hover:bg-canvas"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <main className="flex flex-1 flex-col gap-6 p-6 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
