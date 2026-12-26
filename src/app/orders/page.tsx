"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, PackageCheck, RefreshCw, Search } from "lucide-react";
import {
  cn,
  formatBDT,
  formatDate,
  ORDER_STATUS_META,
  PAYMENT_METHOD_META,
} from "@/lib/utils";

interface OrderRow {
  id: string;
  orderNumber: string;
  gameTitle: string;
  packageName: string;
  playerUid: string;
  zoneId: string | null;
  amount: number;
  paymentMethod: "WALLET" | "BKASH" | "NAGAD" | "ROCKET";
  trxId: string | null;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";
  adminNote: string | null;
  refunded: boolean;
  createdAt: string;
}

const STATUS_TABS = ["ALL", "PENDING", "PROCESSING", "COMPLETED", "CANCELLED"] as const;

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/orders?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadOrders, 200);
    return () => clearTimeout(t);
  }, [loadOrders]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-[#0c12d9] uppercase">
            <PackageCheck className="h-3.5 w-3.5" />
            Order History
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-600">
            Track live fulfillment status, delivery notes, and receipts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0d1713] px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/15"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            href="/topup"
            className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-emerald-950 transition hover:bg-emerald-400"
          >
            New Order
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                statusFilter === tab
                  ? "border-emerald-400 bg-emerald-500 text-emerald-950"
                  : "border-emerald-500/20 bg-[#0d1713] text-slate-300 hover:border-emerald-400/50"
              )}
            >
              {tab === "ALL" ? "All Orders" : ORDER_STATUS_META[tab].label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-400/70" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, Game or UID..."
            className="w-full rounded-xl border border-emerald-500/20 bg-[#0d1713] py-2 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="glass-card flex items-center justify-center rounded-2xl py-20 text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-400" />
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-card rounded-2xl px-6 py-16 text-center">
          <PackageCheck className="mx-auto mb-3 h-10 w-10 text-emerald-400/50" />
          <p className="font-display text-lg font-bold text-white">No orders found</p>
          <p className="mt-1 text-sm text-slate-400">
            Ready to power up your favorite game? Place your first top-up order!
          </p>
          <Link
            href="/topup"
            className="mt-5 inline-flex rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-400"
          >
            Explore Top-Up Store
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="glass-card hidden overflow-hidden rounded-2xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-emerald-500/15 bg-emerald-500/5 text-xs font-bold tracking-wider text-emerald-200/80 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Game & Package</th>
                    <th className="px-5 py-3.5">Player UID</th>
                    <th className="px-5 py-3.5">Payment</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/10">
                  {orders.map((order) => {
                    const statusMeta = ORDER_STATUS_META[order.status];
                    const payMeta = PAYMENT_METHOD_META[order.paymentMethod];
                    return (
                      <tr key={order.id} className="transition hover:bg-emerald-500/[0.04]">
                        <td className="px-5 py-4 align-top">
                          <span className="font-mono text-xs font-bold text-emerald-300">
                            {order.orderNumber}
                          </span>
                          {order.adminNote && (
                            <p className="mt-1 max-w-[200px] text-[11px] text-slate-400">
                              Note: {order.adminNote}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 align-top">
                          <p className="font-semibold text-white">{order.gameTitle}</p>
                          <p className="text-xs text-emerald-300/90">{order.packageName}</p>
                        </td>
                        <td className="px-5 py-4 align-top font-mono text-xs text-slate-200">
                          {order.playerUid}
                          {order.zoneId && (
                            <span className="block text-slate-400">Zone: {order.zoneId}</span>
                          )}
                        </td>
                        <td className="px-5 py-4 align-top">
                          <span
                            className={cn(
                              "inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                              payMeta.badgeClass
                            )}
                          >
                            {payMeta.short}
                          </span>
                          {order.trxId && (
                            <p className="mt-1 font-mono text-[10px] text-slate-400">
                              {order.trxId}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 align-top tabular-nums font-bold text-white">
                          {formatBDT(order.amount, true)}
                          {order.refunded && (
                            <span className="mt-0.5 block text-[10px] font-bold text-emerald-400 uppercase">
                              Refunded
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 align-top">
                          <span
                            className={cn(
                              "inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold",
                              statusMeta.badgeClass
                            )}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 align-top text-xs whitespace-nowrap text-slate-400">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {orders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              const payMeta = PAYMENT_METHOD_META[order.paymentMethod];
              return (
                <div key={order.id} className="glass-card rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      {order.orderNumber}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                        statusMeta.badgeClass
                      )}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-white">
                    {order.gameTitle}
                  </p>
                  <p className="text-xs font-medium text-emerald-300">{order.packageName}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/12 pt-3 text-xs">
                    <div className="space-y-0.5 text-slate-400">
                      <p>
                        UID: <span className="font-mono text-white">{order.playerUid}</span>
                        {order.zoneId ? ` (${order.zoneId})` : ""}
                      </p>
                      <p>{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-base font-extrabold text-white">
                        {formatBDT(order.amount, true)}
                      </p>
                      <span
                        className={cn(
                          "inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold",
                          payMeta.badgeClass
                        )}
                      >
                        {payMeta.short}
                      </span>
                    </div>
                  </div>
                  {order.refunded && (
                    <p className="mt-2 text-[11px] font-bold text-emerald-400">
                      ✓ Automatically refunded to your Wallet
                    </p>
                  )}
                  {order.adminNote && (
                    <p className="mt-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                      Note: {order.adminNote}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
