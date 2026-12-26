"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Gamepad2,
  LayoutDashboard,
  PackageCheck,
  Settings,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: PackageCheck },
  { href: "/admin/deposits", label: "Add Money", icon: Wallet },
  { href: "/admin/games", label: "Games & Packs", icon: Gamepad2 },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Admin Top Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber-500/25 bg-[#101814] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-lg font-extrabold text-white">
              Gamer Topup Admin Panel
            </h1>
            <p className="text-xs text-slate-400">
              Manage orders, wallet deposits, catalog pricing & site settings.
            </p>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition sm:text-sm",
                active
                  ? "border-emerald-400 bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-950/40"
                  : "border-emerald-500/20 bg-[#0c1612] text-slate-300 hover:border-emerald-400/45 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {children}
    </div>
  );
}
