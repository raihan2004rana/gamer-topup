import React from "react";
import Link from "next/link";

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-slate-900">
        Refund & Cancellation Policy
      </h1>
      <div className="glass-card space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-slate-300">
        <h2 className="font-display text-lg font-bold text-white">1. Automatic Wallet Refunds</h2>
        <p>
          If an order paid via <strong>Gamer Topup Wallet</strong> is cancelled before fulfillment
          (for example, due to stock shortage or server maintenance), the full order amount is
          automatically refunded back to your Gamer Topup Wallet balance.
        </p>
        <h2 className="font-display text-lg font-bold text-white">2. Completed Digital Orders</h2>
        <p>
          Because in-game currencies (Diamonds, UC, VP) and digital gift card codes are non-returnable
          virtual goods, orders marked <strong>Completed</strong> cannot be refunded or reversed.
        </p>
        <h2 className="font-display text-lg font-bold text-white">3. Manual MFS Orders</h2>
        <p>
          If a direct bKash, Nagad, or Rocket order cannot be fulfilled, our team will contact you
          to either credit the amount to your Gamer Topup Wallet or return it to your sending
          number.
        </p>
        <p className="pt-2 text-xs text-slate-400">
          Have an issue with an order? Contact us on our{" "}
          <Link href="/support" className="text-emerald-400 hover:underline">
            Support Page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
