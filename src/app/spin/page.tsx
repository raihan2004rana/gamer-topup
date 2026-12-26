"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Gift, Sparkles } from "lucide-react";
import { useApp } from "@/components/AppContext";

const PRIZES = [
  { label: "৳10 Bonus", code: "GT10BONUS", color: "#10b981" },
  { label: "৳20 Off", code: "GT20OFF", color: "#f59e0b" },
  { label: "Try Again", code: "", color: "#6366f1" },
  { label: "৳50 Off", code: "GTVIP50", color: "#ec4899" },
  { label: "Free 25💎", code: "GTFF25", color: "#06b6d4" },
  { label: "৳15 Off", code: "GT15DEAL", color: "#f97316" },
];

export default function FreeSpinPage() {
  const { toast } = useApp();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [prize, setPrize] = useState<(typeof PRIZES)[number] | null>(null);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setPrize(null);

    const winIndex = Math.floor(Math.random() * PRIZES.length);
    const sliceAngle = 360 / PRIZES.length;
    const targetSliceCenter = winIndex * sliceAngle + sliceAngle / 2;
    const nextRotation = rotation + 360 * 5 + (360 - targetSliceCenter - (rotation % 360));
    setRotation(nextRotation);

    setTimeout(() => {
      setSpinning(false);
      const won = PRIZES[winIndex];
      setPrize(won);
      if (won.code) {
        toast(`You won ${won.label}! Code: ${won.code}`, "success");
      } else {
        toast("Almost there! Try spinning again.", "info");
      }
    }, 3600);
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast(`Copied ${code}!`, "success");
    } catch {
      toast(`Code: ${code}`, "info");
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 text-center sm:px-6">
      <div className="mb-4 flex justify-start">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-[#0c12d9]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>

      <div className="glass-card space-y-6 rounded-3xl p-6 sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Gamer Topup Rewards
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-white">
            Free Spin & Win
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Spin the wheel for instant promo codes and bonus diamond offers!
          </p>
        </div>

        {/* Wheel */}
        <div className="relative mx-auto h-72 w-72 sm:h-80 sm:w-80">
          {/* Top Pointer */}
          <div className="absolute -top-3 left-1/2 z-20 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-amber-300 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]" />

          <div
            className="relative h-full w-full rounded-full border-[8px] border-emerald-400/80 shadow-[0_0_40px_-8px_rgba(16,185,129,0.6)]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? "transform 3.5s cubic-bezier(0.15, 0.85, 0.2, 1)" : "none",
              background: `conic-gradient(${PRIZES.map(
                (p, i) =>
                  `${p.color} ${(i * 100) / PRIZES.length}% ${((i + 1) * 100) / PRIZES.length}%`
              ).join(", ")})`,
            }}
          >
            {PRIZES.map((p, i) => {
              const angle = i * (360 / PRIZES.length) + 30;
              return (
                <span
                  key={p.label}
                  className="absolute top-1/2 left-1/2 origin-left text-[11px] font-black text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] sm:text-xs"
                  style={{
                    transform: `rotate(${angle - 90}deg) translateX(36px) translateY(-50%)`,
                  }}
                >
                  {p.label}
                </span>
              );
            })}
          </div>

          {/* Center button */}
          <button
            type="button"
            disabled={spinning}
            onClick={handleSpin}
            className="absolute top-1/2 left-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-amber-300 bg-[#07110e] text-xs font-black tracking-wider text-white uppercase shadow-xl transition hover:scale-105 disabled:opacity-70"
          >
            {spinning ? "..." : "SPIN"}
          </button>
        </div>

        <button
          type="button"
          disabled={spinning}
          onClick={handleSpin}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-8 py-3 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-400 disabled:opacity-60 emerald-glow"
        >
          <Gift className="h-4 w-4" />
          {spinning ? "Spinning..." : "স্পিন করুন"}
        </button>

        {prize && (
          <div className="mx-auto max-w-sm rounded-2xl border border-emerald-500/30 bg-[#07110d] p-4">
            <p className="text-xs font-semibold text-emerald-300 uppercase">Result</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-white">{prize.label}</p>
            {prize.code ? (
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 font-mono text-sm font-bold text-emerald-300">
                  {prize.code}
                </span>
                <button
                  type="button"
                  onClick={() => copyCode(prize.code)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-400">Give it another spin for a reward!</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
