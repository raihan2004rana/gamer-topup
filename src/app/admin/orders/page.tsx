"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, Search, X } from "lucide-react";
import { useApp } from "@/components/AppContext";
import {
  cn,
  formatBDT,
  formatDate,
  ORDER_STATUS_META,
  PAYMENT_METHOD_META,
} from "@/lib/utils";

interface AdminOrder {
  id: string;
  orderNumber: string;
  gameTitle: string;
  packageName: string;
  playerUid: string;
  zoneId: string | null;
  amount: number;
  paymentMethod: "WALLET" | "BKASH" | "NAGAD" | "ROCKET";
  senderNumber: string | null;
  trxId: string | null;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";
  adminNote: string | null;
  refunded: boolean;
  createdAt: string;
  user: { id: string; name: string; email: string; phone: string | null };
}

const STATUS_TABS = ["ALL", "PENDING", "PROCESSING", "COMPLETED", "CANCELLED"] as const;

export default function AdminOrdersPage() {
  const { toast } = useApp();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<AdminOrder | null>(null);
  const [newStatus, setNewStatus] = useState<AdminOrder["status"]>("COMPLETED");
  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/admin/orders?${params.toString()}`, { cache: "no-store" });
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

  const openEditModal = (order: AdminOrder) => {
    setEditing(order);
    setNewStatus(order.status);
    setAdminNote(order.adminNote ?? "");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/orders/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, adminNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not update order.", "error");
        return;
      }

      if (data.refundedAmount > 0) {
        toast(
          `Order cancelled & ${formatBDT(data.refundedAmount, true)} refunded to user's wallet!`,
          "success"
        );
      } else {
        toast(`Order ${editing.orderNumber} updated to ${newStatus}.`, "success");
      }

      setEditing(null);
      await loadOrders();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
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
                  : "border-emerald-500/20 bg-[#0c1612] text-slate-300 hover:border-emerald-400/45"
              )}
            >
              {tab === "ALL" ? "All" : ORDER_STATUS_META[tab].label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-400/70" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order ID, UID, TrxID, Email..."
              className="w-full rounded-xl border border-emerald-500/20 bg-[#0c1612] py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-400 sm:text-sm"
            />
          </div>
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center justify-center rounded-xl border border-emerald-500/25 bg-[#0c1612] px-3 text-emerald-300 hover:bg-emerald-500/15"
            aria-label="Refresh orders"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="glass-card flex items-center justify-center rounded-2xl py-20 text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-400" />
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-card rounded-2xl py-16 text-center text-sm text-slate-400">
          No orders match your filters.
        </div>
      ) : (
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-emerald-500/15 bg-emerald-500/5 text-xs font-bold text-emerald-200/80 uppercase">
                <tr>
                  <th className="px-4 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Game & Package</th>
                  <th className="px-4 py-3.5">Player ID</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-emerald-500/[0.04]">
                    <td className="px-4 py-3.5 align-top">
                      <span className="font-mono text-xs font-bold text-emerald-300">
                        {order.orderNumber}
                      </span>
                      <p className="mt-0.5 text-[11px] whitespace-nowrap text-slate-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="text-xs font-semibold text-white">{order.user.name}</p>
                      <p className="text-[11px] text-slate-400">{order.user.email}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="text-xs font-semibold text-white">{order.gameTitle}</p>
                      <p className="text-[11px] text-emerald-300">{order.packageName}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top font-mono text-xs text-slate-200">
                      {order.playerUid}
                      {order.zoneId && (
                        <span className="block text-slate-400">Zone: {order.zoneId}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <span
                        className={cn(
                          "inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold",
                          PAYMENT_METHOD_META[order.paymentMethod].badgeClass
                        )}
                      >
                        {PAYMENT_METHOD_META[order.paymentMethod].short}
                      </span>
                      {order.trxId && (
                        <p className="mt-1 font-mono text-[10px] text-slate-300">
                          {order.trxId}
                        </p>
                      )}
                      {order.senderNumber && (
                        <p className="font-mono text-[10px] text-slate-500">
                          {order.senderNumber}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top tabular-nums font-bold text-white">
                      {formatBDT(order.amount)}
                      {order.refunded && (
                        <span className="block text-[10px] text-emerald-400 uppercase">
                          Refunded
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <span
                        className={cn(
                          "inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold",
                          ORDER_STATUS_META[order.status].badgeClass
                        )}
                      >
                        {ORDER_STATUS_META[order.status].label}
                      </span>
                      {order.adminNote && (
                        <p className="mt-1 max-w-[160px] truncate text-[10px] text-slate-400">
                          {order.adminNote}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(order)}
                        className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Update Order Modal */}
      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#0b1612] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Update {editing.orderNumber}
                </h3>
                <p className="text-xs text-slate-400">
                  {editing.gameTitle} — {editing.packageName} ({formatBDT(editing.amount)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                  Order Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as AdminOrder["status"])}
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                >
                  <option value="PENDING">Pending</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              {newStatus === "CANCELLED" &&
                editing.paymentMethod === "WALLET" &&
                !editing.refunded && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                    Cancelling this Wallet-paid order will automatically refund{" "}
                    <strong>{formatBDT(editing.amount, true)}</strong> back to{" "}
                    {editing.user.name}&apos;s wallet balance.
                  </div>
                )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                  Admin Note / Gift Card Code (Optional)
                </label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="e.g. Delivered! Or paste digital gift card code..."
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-white/15 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-extrabold text-emerald-950 hover:bg-emerald-400 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
