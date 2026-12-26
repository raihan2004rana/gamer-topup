"use client";

import React, { useState } from "react";
import { ChevronDown, Clock, Headphones, Mail, MessageCircle, Send } from "lucide-react";
import { useApp } from "@/components/AppContext";

const FAQS = [
  {
    q: "How fast will I receive my diamonds or UC after ordering?",
    a: "Most UID top-ups are delivered within 5–15 minutes after payment verification. Wallet orders are prioritized for the fastest processing.",
  },
  {
    q: "Do I need to share my game password?",
    a: "Never! Gamer Topup only requires your Player UID (and Zone/Server ID for games like Mobile Legends). Never share your password with anyone.",
  },
  {
    q: "How does Add Money work?",
    a: "Go to the Wallet page, choose bKash/Nagad/Rocket, Send Money to the shown number, and submit your amount, sender number, and TrxID. Once our admin approves it, your balance is credited instantly.",
  },
  {
    q: "What if I paid from my Wallet and my order gets cancelled?",
    a: "Any order paid with your Gamer Topup Wallet is automatically refunded right back to your wallet balance if cancelled by our team.",
  },
  {
    q: "I entered the wrong Player UID. Can I change it?",
    a: "Contact our WhatsApp or Telegram support immediately with your Order ID. If the order has not yet been delivered, we can update or cancel it for you.",
  },
];

export default function SupportPage() {
  const { settings } = useApp();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-[#0c12d9] uppercase">
          <Headphones className="h-3.5 w-3.5" />
          Help Center
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
          How Can We Help You?
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
          Reach our support team anytime during active hours for order updates, deposit approvals,
          or payment help.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <a
          href={settings.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-card flex flex-col items-center rounded-2xl p-6 text-center transition hover:border-emerald-400/50"
        >
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <MessageCircle className="h-6 w-6" />
          </span>
          <h2 className="font-display text-lg font-bold text-white">WhatsApp</h2>
          <p className="mt-1 text-xs text-slate-400">Fastest reply for urgent orders</p>
        </a>

        <a
          href={settings.telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-card flex flex-col items-center rounded-2xl p-6 text-center transition hover:border-sky-400/50"
        >
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
            <Send className="h-6 w-6" />
          </span>
          <h2 className="font-display text-lg font-bold text-white">Telegram</h2>
          <p className="mt-1 text-xs text-slate-400">Offers, stock notices & direct chat</p>
        </a>

        <a
          href={`mailto:${settings.supportEmail}`}
          className="glass-card flex flex-col items-center rounded-2xl p-6 text-center transition hover:border-emerald-400/50"
        >
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
            <Mail className="h-6 w-6" />
          </span>
          <h2 className="font-display text-lg font-bold text-white">Email Support</h2>
          <p className="mt-1 text-xs text-slate-400">{settings.supportEmail}</p>
        </a>
      </div>

      <div className="flex items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-[#0c12d9]">
        <Clock className="h-4 w-4 text-[#0c12d9]" />
        <span>Support Hours: {settings.supportHours}</span>
      </div>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-extrabold text-slate-900">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((faq, idx) => {
            const open = openIdx === idx;
            return (
              <div key={faq.q} className="glass-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white sm:text-base"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-emerald-400 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="border-t border-emerald-500/12 px-5 py-3.5 text-sm leading-relaxed text-slate-300">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
