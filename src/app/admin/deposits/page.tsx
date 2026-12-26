"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Loader2, RefreshCw, X } from "lucide-react";
import { useApp } from "@/components/AppContext";
import {
  cn,
  DEPOSIT_STATUS_META,
  formatBDT,
  formatDate,
  PAYMENT_METHOD_META,
} from "@/lib/utils";

interface AdminDeposit {
  id: string;
  depositNumber: string;
  method: "BKASH" | "NAGAD" | "ROCKET";
  amount: number;
  senderNumber: string;
  trxId: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
  user: { id: string; name: string; email: string; phone: string | null; walletBalance: number };
  reviewedBy: { name: string } | null;
}

export default function AdminDepositsPage() {
  const { toast } = useApp();
  const [deposits, setDeposits] = useState<AdminDeposit[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminDeposit | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  const loadDeposits = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      const res = await fetch(`/api/admin/deposits?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setDeposits(data.deposits ?? []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadDeposits();
  }, [loadDeposits]);

  const handleApprove = async (dep: AdminDeposit) => {
    setBusyId(dep.id);
    try {
      const res = await fetch(`/api/admin/deposits/${dep.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "APPROVE",
          adminNote: `Approved and credited ${formatBDT(dep.amount, true)}.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not approve deposit.", "error");
        return;
      }
      toast(
        `Approved ${dep.depositNumber}! Credited ${formatBDT(dep.amount)} to ${dep.user.name}.`,
        "success"
      );
      await loadDeposits();
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setBusyId(rejectTarget.id);
    try {
      const res = await fetch(`/api/admin/deposits/${rejectTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REJECT",
          adminNote: rejectNote.trim() || "TrxID could not be verified.",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not reject deposit.", "error");
        return;
      }
      toast(`Rejected deposit ${rejectTarget.depositNumber}.`, "info");
      setRejectTarget(null);
      setRejectNote("");
      await loadDeposits();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((tab) => (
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
              {tab === "ALL" ? "All Requests" : DEPOSIT_STATUS_META[tab].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={loadDeposits}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0c1612] px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/15"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="glass-card flex items-center justify-center rounded-2xl py-20 text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-400" />
          Loading deposit requests...
        </div>
      ) : deposits.length === 0 ? (
        <div className="glass-card rounded-2xl py-16 text-center text-sm text-slate-400">
          No deposit requests found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {deposits.map((dep) => {
            const statusMeta = DEPOSIT_STATUS_META[dep.status];
            const methodMeta = PAYMENT_METHOD_META[dep.method];
            const busy = busyId === dep.id;
            return (
              <div key={dep.id} className="glass-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-300">
                        {dep.depositNumber}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase",
                          methodMeta.badgeClass
                        )}
                      >
                        {methodMeta.short}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-bold",
                        statusMeta.badgeClass
                      )}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <div>
                      <p className="font-bold text-white">{dep.user.name}</p>
                      <p className="text-xs text-slate-400">{dep.user.email}</p>
                    </div>
                    <p className="font-display tabular-nums text-2xl font-extrabold text-emerald-400">
                      {formatBDT(dep.amount, true)}
                    </p>
                  </div>

                  <div className="mt-3 space-y-1 rounded-xl border border-emerald-500/12 bg-[#08110e] p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Sender Number</span>
                      <span className="font-mono font-semibold text-white">{dep.senderNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Transaction ID</span>
                      <span className="font-mono font-bold text-emerald-300">{dep.trxId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Submitted</span>
                      <span className="text-slate-300">{formatDate(dep.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Current Wallet</span>
                      <span className="tabular-nums font-semibold text-white">
                        {formatBDT(dep.user.walletBalance, true)}
                      </span>
                    </div>
                  </div>

                  {dep.adminNote && (
                    <p className="mt-2.5 text-xs text-slate-400">
                      Note: <span className="text-slate-200">{dep.adminNote}</span>
                    </p>
                  )}
                </div>

                {dep.status === "PENDING" && (
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleApprove(dep)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold text-emerald-950 transition hover:bg-emerald-400 disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Approve & Credit
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setRejectTarget(dep);
                        setRejectNote("");
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 py-2.5 text-xs font-bold text-rose-300 transition hover:bg-rose-500/25 disabled:opacity-60"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#150c0f] p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Reject {rejectTarget.depositNumber}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Provide a reason shown to {rejectTarget.user.name}.
            </p>
            <form onSubmit={handleRejectConfirm} className="mt-4 space-y-4">
              <textarea
                rows={3}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="e.g. TrxID not found in statement."
                className="w-full rounded-xl border border-rose-500/25 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-rose-400"
              />
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="rounded-xl border border-white/15 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === rejectTarget.id}
                  className="rounded-xl bg-rose-500 py-2.5 text-sm font-extrabold text-white hover:bg-rose-400 disabled:opacity-60"
                >
                  Confirm Reject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
