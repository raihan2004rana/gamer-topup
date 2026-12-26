"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  DollarSign,
  Loader2,
  PackageCheck,
  Users,
  Wallet,
} from "lucide-react";
import { cn, DEPOSIT_STATUS_META, formatBDT, formatDate, ORDER_STATUS_META } from "@/lib/utils";

interface OverviewData {
  stats: {
    totalRevenue: number;
    pendingOrders: number;
    totalOrders: number;
    pendingDeposits: number;
    totalUsers: number;
  };
  recentOrders: {
    id: string;
    orderNumber: string;
    gameTitle: string;
    packageName: string;
    amount: number;
    status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";
    createdAt: string;
    user: { name: string; email: string };
  }[];
  recentDeposits: {
    id: string;
    depositNumber: string;
    method: string;
    amount: number;
    trxId: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    createdAt: string;
    user: { name: string; email: string };
  }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="glass-card flex items-center justify-center rounded-2xl py-24 text-slate-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-400" />
        Loading dashboard metrics...
      </div>
    );
  }

  const cards = [
    {
      label: "Total Revenue",
      value: formatBDT(data.stats.totalRevenue, true),
      sub: "From completed orders",
      icon: DollarSign,
      color: "text-emerald-400 bg-emerald-500/15",
    },
    {
      label: "Pending Orders",
      value: String(data.stats.pendingOrders),
      sub: `${data.stats.totalOrders} total orders`,
      icon: Clock,
      color: "text-amber-300 bg-amber-500/15",
      href: "/admin/orders",
    },
    {
      label: "Pending Add Money",
      value: String(data.stats.pendingDeposits),
      sub: "Awaiting approval",
      icon: Wallet,
      color: "text-sky-300 bg-sky-500/15",
      href: "/admin/deposits",
    },
    {
      label: "Total Users",
      value: String(data.stats.totalUsers),
      sub: "Registered gamers",
      icon: Users,
      color: "text-violet-300 bg-violet-500/15",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          const inner = (
            <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-5 transition hover:border-emerald-400/45">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-slate-400 uppercase">{c.label}</p>
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", c.color)}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display tabular-nums text-2xl font-extrabold text-white sm:text-3xl">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{c.sub}</p>
            </div>
          );
          return c.href ? (
            <Link key={c.label} href={c.href}>
              {inner}
            </Link>
          ) : (
            <div key={c.label}>{inner}</div>
          );
        })}
      </div>

      {/* Recent Queues */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <section className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <PackageCheck className="h-5 w-5 text-emerald-400" />
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Manage All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/12 bg-[#08110e] p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {order.gameTitle}{" "}
                    <span className="font-normal text-emerald-300">• {order.packageName}</span>
                  </p>
                  <p className="text-xs text-slate-400">
                    {order.orderNumber} • {order.user.name}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular-nums text-sm font-bold text-white">
                    {formatBDT(order.amount)}
                  </p>
                  <span
                    className={cn(
                      "inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold",
                      ORDER_STATUS_META[order.status].badgeClass
                    )}
                  >
                    {ORDER_STATUS_META[order.status].label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Deposits */}
        <section className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Wallet className="h-5 w-5 text-emerald-400" />
              Recent Add Money Requests
            </h2>
            <Link
              href="/admin/deposits"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Review All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.recentDeposits.map((dep) => (
              <div
                key={dep.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/12 bg-[#08110e] p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {dep.user.name}{" "}
                    <span className="font-mono text-xs text-emerald-300">({dep.method})</span>
                  </p>
                  <p className="text-xs text-slate-400">
                    TrxID: <span className="font-mono text-slate-200">{dep.trxId}</span> •{" "}
                    {formatDate(dep.createdAt)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular-nums text-sm font-bold text-white">
                    {formatBDT(dep.amount)}
                  </p>
                  <span
                    className={cn(
                      "inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold",
                      DEPOSIT_STATUS_META[dep.status].badgeClass
                    )}
                  >
                    {DEPOSIT_STATUS_META[dep.status].label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
