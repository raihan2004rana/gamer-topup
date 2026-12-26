"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { QrCodePlaceholder } from "@/components/QrCodePlaceholder";
import { PaymentLogo } from "@/components/PaymentLogos";
import { cn, formatBDT, formatDate, PAYMENT_METHOD_META } from "@/lib/utils";

interface PkgItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  bonusText: string | null;
  inStock: boolean;
}

interface GameDetail {
  id: string;
  slug: string;
  title: string;
  category: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  bannerUrl: string | null;
  deliveryTime: string;
  requiresZoneId: boolean;
  uidLabel: string;
  uidPlaceholder: string;
  zoneLabel: string | null;
  zonePlaceholder: string | null;
  instructions: string | null;
  badgeText: string | null;
  packages: PkgItem[];
}

interface ReceiptOrder {
  orderNumber: string;
  gameTitle: string;
  packageName: string;
  playerUid: string;
  zoneId: string | null;
  amount: number;
  paymentMethod: string;
  status: string;
  trxId: string | null;
  createdAt: string;
}

type PaymentChoice = "WALLET" | "BKASH" | "NAGAD" | "ROCKET";

export function TopupCheckoutClient({ game }: { game: GameDetail }) {
  const router = useRouter();
  const { user, setUser, settings, toast } = useApp();

  const firstInStock = game.packages.find((p) => p.inStock)?.id ?? game.packages[0]?.id ?? "";
  const [selectedPkgId, setSelectedPkgId] = useState(firstInStock);
  const [playerUid, setPlayerUid] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [uidVerified, setUidVerified] = useState(false);

  // Two-mode UX matching reference: "WALLET" vs "DIRECT" (bKash/Nagad/Rocket)
  const [payGroup, setPayGroup] = useState<"WALLET" | "DIRECT">("WALLET");
  const [mfsMethod, setMfsMethod] = useState<"BKASH" | "NAGAD" | "ROCKET">("BKASH");
  const [senderNumber, setSenderNumber] = useState(user?.phone ?? "");
  const [trxId, setTrxId] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptOrder | null>(null);

  const paymentMethod: PaymentChoice = payGroup === "WALLET" ? "WALLET" : mfsMethod;

  const selectedPkg = useMemo(
    () => game.packages.find((p) => p.id === selectedPkgId) ?? null,
    [game.packages, selectedPkgId]
  );

  const walletBalance = user?.walletBalance ?? 0;
  const hasSufficientWallet = selectedPkg ? walletBalance >= selectedPkg.price : false;

  const activeMfs = useMemo(() => {
    if (mfsMethod === "BKASH") {
      return { name: "bKash", number: settings.bkashNumber, type: settings.bkashType };
    }
    if (mfsMethod === "NAGAD") {
      return { name: "Nagad", number: settings.nagadNumber, type: settings.nagadType };
    }
    return { name: "Rocket", number: settings.rocketNumber, type: settings.rocketType };
  }, [mfsMethod, settings]);

  const handleVerifyUid = () => {
    if (playerUid.trim().length < 3) {
      setUidVerified(false);
      toast(`Please enter a valid ${game.uidLabel} first.`, "error");
      return;
    }
    setUidVerified(true);
    toast(`${game.uidLabel} ${playerUid.trim()} looks valid!`, "success");
  };

  const copyNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num.replace(/-/g, ""));
      toast(`Copied ${num}!`, "success");
    } catch {
      toast(`Number: ${num}`, "info");
    }
  };

  const validateBeforeConfirm = () => {
    setFormError(null);
    if (!user) {
      router.push(`/login?next=/topup/${game.slug}`);
      return;
    }
    if (!selectedPkg || !selectedPkg.inStock) {
      setFormError("Please select an available package.");
      return;
    }
    if (playerUid.trim().length < 3) {
      setFormError(`Please enter a valid ${game.uidLabel}.`);
      return;
    }
    if (game.requiresZoneId && !zoneId.trim()) {
      setFormError(`Please enter your ${game.zoneLabel || "Zone ID"}.`);
      return;
    }
    if (paymentMethod === "WALLET") {
      if (!hasSufficientWallet) {
        setFormError("Insufficient wallet balance. Switch to Direct or Add Fund to Wallet.");
        return;
      }
    } else {
      if (!/^01[3-9]\d{8}$/.test(senderNumber.trim())) {
        setFormError("Enter a valid 11-digit sender number (e.g. 017XXXXXXXX).");
        return;
      }
      if (trxId.trim().length < 5) {
        setFormError("Enter a valid Transaction ID (TrxID).");
        return;
      }
    }
    setConfirmOpen(true);
  };

  const handleSubmitOrder = async () => {
    if (!selectedPkg) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: game.id,
          packageId: selectedPkg.id,
          playerUid: playerUid.trim(),
          zoneId: game.requiresZoneId ? zoneId.trim() : "",
          paymentMethod,
          senderNumber: paymentMethod !== "WALLET" ? senderNumber.trim() : "",
          trxId: paymentMethod !== "WALLET" ? trxId.trim() : "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setConfirmOpen(false);
        setFormError(data.error || "Failed to place order.");
        toast(data.error || "Order failed.", "error");
        return;
      }
      if (user && typeof data.walletBalance === "number") {
        setUser({ ...user, walletBalance: data.walletBalance });
      }
      setConfirmOpen(false);
      setReceipt(data.order);
      setTrxId("");
      toast(`Order ${data.order.orderNumber} placed!`, "success");
    } catch {
      setConfirmOpen(false);
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf5f0] pb-12">
      {/* Full-width #0000FF Game Banner Strip (exact match to reference) */}
      <div className="w-full bg-[#0000ff] py-4 text-white shadow-sm">
        <div className="mx-auto flex max-w-[560px] items-center gap-3.5 px-4">
          <img
            src={game.imageUrl}
            alt={game.title}
            className="h-14 w-14 shrink-0 rounded-xl border-2 border-white/30 bg-white object-cover shadow-md"
          />
          <div className="min-w-0">
            <h1 className="font-bree truncate text-xl font-bold tracking-wide text-white uppercase sm:text-2xl">
              {game.title}
            </h1>
            <div className="mt-1 h-[3px] w-12 rounded-full bg-white/50" />
          </div>
        </div>
      </div>

      {/* Narrow Single-Column Stepped Checkout */}
      <div className="mx-auto max-w-[560px] space-y-4 px-4 pt-5">
        {/* Card 1: 1 Select Package (exact clean header-only match to user screenshot — no package list shown) */}
        <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3 pb-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0000ff] text-xs font-extrabold text-white">
              1
            </span>
            <h2 className="font-bree text-[15px] font-bold text-[#071c35]">Select Package</h2>
          </div>
          <div className="h-px w-full bg-[#e2e8f0]" />
        </section>

        {/* Card 2: 2 Checkout */}
        <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2.5 border-b border-[#e2e8f0] px-4 py-3.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0000ff] text-xs font-extrabold text-white">
              2
            </span>
            <h2 className="text-[15px] font-extrabold text-[#071c35]">Checkout</h2>
          </div>

          <div className="space-y-5 p-4">
            {/* YOUR DETAILS */}
            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <span className="h-3.5 w-[3px] rounded-full bg-[#0000ff]" />
                <span className="text-[11px] font-extrabold tracking-wider text-[#071c35] uppercase">
                  Your Details
                </span>
              </div>

              <div className="space-y-3 rounded-xl border border-[#c7cbff] bg-[#eef0ff] p-3.5">
                <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#0000ff] shadow-xs">
                  {game.title}
                </span>

                <div>
                  <label htmlFor="player-uid-input" className="mb-1.5 block text-xs font-bold text-[#071c35]">
                    {game.title} {game.uidLabel} *
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="player-uid-input"
                      name="playerUid"
                      type="text"
                      value={playerUid}
                      onChange={(e) => {
                        setPlayerUid(e.target.value);
                        setUidVerified(false);
                      }}
                      placeholder={game.uidPlaceholder}
                      className="flex-1 rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#071c35] outline-none focus:border-[#0000ff]"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyUid}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0000ff] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0000d9]"
                    >
                      <Search className="h-3.5 w-3.5" />
                      Verify
                    </button>
                  </div>
                  {uidVerified && (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      UID format verified: {playerUid.trim()}
                    </p>
                  )}
                </div>

                {game.requiresZoneId && (
                  <div>
                    <label htmlFor="zone-id-input" className="mb-1.5 block text-xs font-bold text-[#071c35]">
                      {game.zoneLabel || "Zone / Server ID"} *
                    </label>
                    <input
                      id="zone-id-input"
                      name="zoneId"
                      type="text"
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      placeholder={game.zonePlaceholder || "Enter Zone ID"}
                      className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#071c35] outline-none focus:border-[#0000ff]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* PAYMENT METHOD */}
            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <span className="h-3.5 w-[3px] rounded-full bg-[#0000ff]" />
                <span className="text-[11px] font-extrabold tracking-wider text-[#071c35] uppercase">
                  Payment Method
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPayGroup("WALLET");
                    setFormError(null);
                  }}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl p-3 text-left transition",
                    payGroup === "WALLET"
                      ? "border-2 border-[#0000ff] bg-[#eef0ff]"
                      : "border border-[#e2e8f0] bg-white hover:border-[#0000ff]/40"
                  )}
                >
                  <Wallet className="h-5 w-5 shrink-0 text-[#0000ff]" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#071c35]">Wallet</p>
                    <p
                      className={cn(
                        "truncate text-[11px] font-semibold",
                        hasSufficientWallet ? "text-emerald-700" : "text-[#dc2626]"
                      )}
                    >
                      {!user
                        ? "Login required"
                        : hasSufficientWallet
                        ? formatBDT(walletBalance)
                        : "Low balance"}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPayGroup("DIRECT");
                    setFormError(null);
                  }}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl p-3 text-left transition",
                    payGroup === "DIRECT"
                      ? "border-2 border-[#0000ff] bg-[#eef0ff]"
                      : "border border-[#e2e8f0] bg-white hover:border-[#0000ff]/40"
                  )}
                >
                  <CreditCard className="h-5 w-5 shrink-0 text-[#0000ff]" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#071c35]">Direct</p>
                    <p className="truncate text-[11px] text-[#64748b]">bKash, Nagad...</p>
                  </div>
                </button>
              </div>

              {/* Direct MFS details when Direct is selected */}
              {payGroup === "DIRECT" && (
                <div className="mt-3 space-y-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5">
                  <div className="grid grid-cols-3 gap-2">
                    {(["BKASH", "NAGAD", "ROCKET"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMfsMethod(m)}
                        className={cn(
                          "flex items-center justify-center rounded-lg border bg-white py-2 transition",
                          mfsMethod === m
                            ? "border-2 border-[#0000ff] shadow-xs"
                            : "border-[#e2e8f0] opacity-75 hover:opacity-100"
                        )}
                      >
                        <PaymentLogo method={m} className="h-6 w-auto" />
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col items-center gap-3 rounded-xl bg-white p-3 sm:flex-row">
                    <QrCodePlaceholder method={mfsMethod} number={activeMfs.number} />
                    <div className="flex-1 space-y-1.5 text-center sm:text-left">
                      <p className="text-xs font-bold text-[#071c35]">
                        {activeMfs.name} • {activeMfs.type}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                        <span className="tabular-nums text-base font-black text-[#0000ff]">
                          {activeMfs.number}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyNumber(activeMfs.number)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#e6e6ff] px-2 py-1 text-[11px] font-bold text-[#0000ff]"
                        >
                          <Copy className="h-3 w-3" />
                          Copy
                        </button>
                      </div>
                      <p className="text-[11px] text-[#64748b]">
                        Send exactly{" "}
                        <strong className="text-[#071c35]">
                          {selectedPkg ? formatBDT(selectedPkg.price) : "amount"}
                        </strong>{" "}
                        and enter details below.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="tel"
                      value={senderNumber}
                      onChange={(e) => setSenderNumber(e.target.value)}
                      placeholder="Sender Number (017...)"
                      className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-xs text-[#071c35] outline-none focus:border-[#0000ff]"
                    />
                    <input
                      type="text"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                      placeholder="Transaction ID (TrxID)"
                      className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 font-mono text-xs text-[#071c35] uppercase outline-none focus:border-[#0000ff]"
                    />
                  </div>
                </div>
              )}

              {formError && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#dc2626]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
            </div>
          </div>

          {/* Tinted Full-Width Order Total Footer Band (#f4f5ff) */}
          <div className="border-t border-[#e2e8f0] bg-[#f4f5ff] px-4 py-4">
            <p className="text-[10px] font-bold tracking-wider text-[#64748b] uppercase">
              Order Total
            </p>
            <p className="mt-0.5 tabular-nums text-2xl font-black text-[#0000ff]">
              {selectedPkg ? formatBDT(selectedPkg.price, true) : "৳ 0.00"}
            </p>
            <button
              type="button"
              onClick={validateBeforeConfirm}
              className="mt-3 w-full rounded-xl bg-[#0000ff] py-3 text-sm font-extrabold text-white shadow-[0_4px_12px_rgba(0,0,255,0.25)] transition hover:bg-[#0000d9]"
            >
              {user ? "Buy now" : "Login to Buy now"}
            </button>
          </div>
        </section>

        {/* Card 3: Rules & Conditions (Bree Serif header) */}
        <section className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <div className="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3">
            <h2 className="font-bree text-[15px] font-bold text-[#071c35]">
              Rules &amp; Conditions
            </h2>
          </div>
          <div className="p-4 text-xs leading-relaxed text-[#475569]">
            {game.instructions || game.description || "No rules found."}
          </div>
        </section>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && selectedPkg && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#071c35]">Confirm Your Order</h3>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#64748b]">Game</span>
                <span className="font-bold text-[#071c35]">{game.title}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748b]">Package</span>
                <span className="font-bold text-[#0000ff]">{selectedPkg.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748b]">{game.uidLabel}</span>
                <span className="font-mono font-bold text-[#071c35]">
                  {playerUid.trim()}
                  {game.requiresZoneId ? ` (${zoneId.trim()})` : ""}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748b]">Payment</span>
                <span className="font-semibold text-[#071c35]">
                  {PAYMENT_METHOD_META[paymentMethod].label}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#e2e8f0] pt-2 font-extrabold">
                <span className="text-[#071c35]">Total</span>
                <span className="tabular-nums text-[#0000ff]">
                  {formatBDT(selectedPkg.price, true)}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
                className="rounded-xl border border-[#e2e8f0] py-2.5 text-sm font-bold text-[#475569] hover:bg-[#f1f5f9]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitOrder}
                disabled={submitting}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0000ff] py-2.5 text-sm font-extrabold text-white hover:bg-[#0000d9] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm &amp; Pay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-extrabold text-[#071c35]">Order Placed!</h3>
            <p className="mt-1 text-xs text-[#64748b]">
              Track live status anytime in My Orders.
            </p>
            <div className="mt-4 space-y-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 text-left text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748b]">Order ID</span>
                <span className="font-mono font-bold text-[#0000ff]">{receipt.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Game</span>
                <span className="font-bold text-[#071c35]">{receipt.gameTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Package</span>
                <span className="text-[#071c35]">{receipt.packageName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Player ID</span>
                <span className="font-mono text-[#071c35]">{receipt.playerUid}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Date</span>
                <span className="text-[#64748b]">{formatDate(receipt.createdAt)}</span>
              </div>
              <div className="flex justify-between border-t border-[#e2e8f0] pt-2 text-sm font-extrabold">
                <span className="text-[#071c35]">Amount</span>
                <span className="tabular-nums text-[#0000ff]">
                  {formatBDT(receipt.amount, true)}
                </span>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="rounded-xl border border-[#e2e8f0] py-2.5 text-sm font-bold text-[#475569]"
              >
                Order Again
              </button>
              <Link
                href="/orders"
                className="rounded-xl bg-[#0000ff] py-2.5 text-sm font-extrabold text-white"
              >
                My Orders
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
