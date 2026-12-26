"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Copy,
  History,
  Loader2,
  PlusCircle,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { QrCodePlaceholder } from "@/components/QrCodePlaceholder";
import { PaymentLogo } from "@/components/PaymentLogos";
import {
  cn,
  DEPOSIT_STATUS_META,
  formatBDT,
  formatDate,
  PAYMENT_METHOD_META,
} from "@/lib/utils";

interface DepositRow {
  id: string;
  depositNumber: string;
  method: "BKASH" | "NAGAD" | "ROCKET";
  amount: number;
  senderNumber: string;
  trxId: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminNote: string | null;
  createdAt: string;
}

interface WalletTx {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  description: string;
  referenceId: string | null;
  createdAt: string;
}

const QUICK_AMOUNTS = [200, 500, 1000, 2000, 5000];

export default function WalletPage() {
  const { user, setUser, settings, toast } = useApp();
  const [balance, setBalance] = useState(user?.walletBalance ?? 0);
  const [deposits, setDeposits] = useState<DepositRow[]>([]);
  const [transactions, setTransactions] = useState<WalletTx[]>([]);
  const [loading, setLoading] = useState(true);

  const [method, setMethod] = useState<"BKASH" | "NAGAD" | "ROCKET">("BKASH");
  const [amount, setAmount] = useState("500");
  const [senderNumber, setSenderNumber] = useState(user?.phone ?? "");
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"transactions" | "deposits">("transactions");

  const loadWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/wallet", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setBalance(data.walletBalance);
      setDeposits(data.deposits ?? []);
      setTransactions(data.transactions ?? []);
      setUser((prev) => (prev ? { ...prev, walletBalance: data.walletBalance } : prev));
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const activeAccount =
    method === "BKASH"
      ? { label: "bKash", number: settings.bkashNumber, type: settings.bkashType, pill: "bg-pink-600" }
      : method === "NAGAD"
      ? { label: "Nagad", number: settings.nagadNumber, type: settings.nagadType, pill: "bg-orange-600" }
      : { label: "Rocket", number: settings.rocketNumber, type: settings.rocketType, pill: "bg-violet-600" };

  const copyNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num.replace(/-/g, ""));
      toast(`Copied ${num}!`, "success");
    } catch {
      toast(`Number: ${num}`, "info");
    }
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          amount: Number(amount),
          senderNumber: senderNumber.trim(),
          trxId: trxId.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not submit deposit request.");
        return;
      }

      toast(`Deposit request ${data.deposit.depositNumber} submitted for review!`, "success");
      setTrxId("");
      setActiveTab("deposits");
      await loadWallet();
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Balance Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-[#0d281f] via-[#0b1814] to-[#08120e] p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 uppercase">
              <Wallet className="h-3.5 w-3.5" />
              Gamer Topup Wallet
            </div>
            <h1 className="mt-3 font-display tabular-nums text-4xl font-extrabold text-white sm:text-5xl">
              {formatBDT(balance, true)}
            </h1>
            <p className="mt-1.5 text-sm text-emerald-100/75">
              Use your wallet balance for 1-click checkout on every game top-up.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-emerald-500/20 bg-black/25 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Pending Deposits</p>
              <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-amber-300">
                {deposits.filter((d) => d.status === "PENDING").length}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-500/20 bg-black/25 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Transactions</p>
              <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-emerald-300">
                {transactions.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Add Money Form + History */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Add Money Form */}
        <section className="glass-card rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div className="mb-5 flex items-center gap-2.5">
            <PlusCircle className="h-5 w-5 text-emerald-400" />
            <h2 className="font-display text-xl font-bold text-white">Add Money</h2>
          </div>

          <form onSubmit={handleDepositSubmit} className="space-y-5">
            {/* MFS Method Selector */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300 uppercase">
                1. Select Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(["BKASH", "NAGAD", "ROCKET"] as const).map((m) => {
                  const meta = PAYMENT_METHOD_META[m];
                  const active = method === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-xl border py-3 text-sm font-bold transition",
                        active
                          ? "border-emerald-400 bg-emerald-500/15 text-white shadow-lg shadow-emerald-950/50"
                          : "border-emerald-500/15 bg-[#08110e] text-slate-400 hover:border-emerald-400/40"
                      )}
                    >
                      <PaymentLogo method={m} className="h-7 w-auto" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Instructions + Copy + QR */}
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-500/20 bg-[#07100c] p-4 sm:flex-row">
              <QrCodePlaceholder method={method} number={activeAccount.number} />
              <div className="flex-1 space-y-2 text-center sm:text-left">
                <span
                  className={cn(
                    "inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white uppercase",
                    activeAccount.pill
                  )}
                >
                  {activeAccount.label} • {activeAccount.type}
                </span>
                <p className="font-display tabular-nums text-lg font-extrabold text-white">
                  {activeAccount.number}
                </p>
                <button
                  type="button"
                  onClick={() => copyNumber(activeAccount.number)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Number
                </button>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Send Money first, then enter the exact amount, sender number & TrxID below.
                </p>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                2. Amount (BDT ৳) *
              </label>
              <input
                type="number"
                required
                min={50}
                max={50000}
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Min ৳ 50"
                className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-4 py-3 text-base font-bold text-white outline-none focus:border-emerald-400 tabular-nums"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(String(val))}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 text-xs font-semibold transition",
                      Number(amount) === val
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                        : "border-emerald-500/15 bg-white/5 text-slate-300 hover:border-emerald-500/35"
                    )}
                  >
                    ৳{val}
                  </button>
                ))}
              </div>
            </div>

            {/* Sender & TrxID */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                  Sender Number *
                </label>
                <input
                  type="tel"
                  required
                  value={senderNumber}
                  onChange={(e) => setSenderNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                  Transaction ID *
                </label>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                  placeholder="e.g. TR89K2M1"
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 font-mono text-sm text-white uppercase placeholder-slate-500 outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-400 disabled:opacity-60 emerald-glow"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="h-4 w-4" />
              )}
              {submitting ? "Submitting Request..." : "Submit Add Money Request"}
            </button>
          </form>
        </section>

        {/* Wallet History & Deposits Tabs */}
        <section className="glass-card rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-emerald-400" />
              <h2 className="font-display text-xl font-bold text-white">Wallet Activity</h2>
            </div>
            <div className="inline-flex rounded-xl border border-emerald-500/20 bg-[#08110e] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("transactions")}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                  activeTab === "transactions"
                    ? "bg-emerald-500 text-emerald-950"
                    : "text-slate-400 hover:text-white"
                )}
              >
                Transactions ({transactions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("deposits")}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                  activeTab === "deposits"
                    ? "bg-emerald-500 text-emerald-950"
                    : "text-slate-400 hover:text-white"
                )}
              >
                Deposit Requests ({deposits.length})
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-400" />
              Loading wallet history...
            </div>
          ) : activeTab === "transactions" ? (
            transactions.length === 0 ? (
              <div className="rounded-xl border border-emerald-500/15 bg-[#08110e] py-14 text-center text-sm text-slate-400">
                No wallet transactions yet. Add money to get started!
              </div>
            ) : (
              <div className="space-y-2.5">
                {transactions.map((tx) => {
                  const isCredit = tx.amount >= 0;
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/12 bg-[#08110e] p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                            isCredit
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-rose-500/15 text-rose-400"
                          )}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {tx.description}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {formatDate(tx.createdAt)}
                            {tx.referenceId && (
                              <span className="ml-2 font-mono text-emerald-300/80">
                                {tx.referenceId}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p
                          className={cn(
                            "tabular-nums text-sm font-extrabold",
                            isCredit ? "text-emerald-400" : "text-rose-400"
                          )}
                        >
                          {isCredit ? "+" : ""}
                          {formatBDT(tx.amount, true)}
                        </p>
                        <p className="tabular-nums text-[11px] text-slate-500">
                          Bal: {formatBDT(tx.balanceAfter, true)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : deposits.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/15 bg-[#08110e] py-14 text-center text-sm text-slate-400">
              No deposit requests submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {deposits.map((dep) => {
                const statusMeta = DEPOSIT_STATUS_META[dep.status];
                const methodMeta = PAYMENT_METHOD_META[dep.method];
                return (
                  <div
                    key={dep.id}
                    className="rounded-xl border border-emerald-500/15 bg-[#08110e] p-4"
                  >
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
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                          statusMeta.badgeClass
                        )}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div className="space-y-0.5 text-xs text-slate-400">
                        <p>
                          Sender: <span className="font-mono text-slate-200">{dep.senderNumber}</span>{" "}
                          • TrxID: <span className="font-mono text-emerald-300">{dep.trxId}</span>
                        </p>
                        <p className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(dep.createdAt)}
                        </p>
                      </div>
                      <p className="tabular-nums text-lg font-extrabold text-white">
                        {formatBDT(dep.amount, true)}
                      </p>
                    </div>

                    {dep.adminNote && (
                      <p className="mt-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                        Note: {dep.adminNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
