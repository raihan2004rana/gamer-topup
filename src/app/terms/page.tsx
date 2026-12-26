import React from "react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-slate-900">Terms & Conditions</h1>
      <div className="glass-card space-y-4 rounded-2xl p-6 text-sm leading-relaxed text-slate-300">
        <p>
          Welcome to <strong>Gamer Topup</strong>. By creating an account, adding funds to your
          wallet, or placing an order, you agree to the following terms:
        </p>
        <h2 className="font-display text-lg font-bold text-white">1. Accuracy of Player Information</h2>
        <p>
          Customers are responsible for providing the correct Player UID, Zone/Server ID, or
          delivery email before confirming an order. Once diamonds, UC, or digital codes are sent
          to the submitted ID, the transaction is final.
        </p>
        <h2 className="font-display text-lg font-bold text-white">2. Manual MFS Verification</h2>
        <p>
          Deposits and direct orders paid via bKash, Nagad, or Rocket require an authentic sender
          number and Transaction ID (TrxID). Submitting fake or duplicate TrxIDs may result in
          account suspension.
        </p>
        <h2 className="font-display text-lg font-bold text-white">3. Pricing & Availability</h2>
        <p>
          All package prices are listed in Bangladeshi Taka (BDT ৳) and may change based on
          publisher and currency updates. Out-of-stock packages cannot be ordered until restocked.
        </p>
        <p className="pt-2 text-xs text-slate-400">
          Need clarification? Visit our{" "}
          <Link href="/support" className="text-emerald-400 hover:underline">
            Support Center
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
