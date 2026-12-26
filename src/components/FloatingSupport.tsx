"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Headphones, MessageCircle, Send, X } from "lucide-react";
import { useApp } from "@/components/AppContext";

export function FloatingSupport() {
  const { settings } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed right-4 bottom-24 z-40 flex flex-col items-end gap-2.5 md:right-6 md:bottom-6">
      {open && (
        <div className="w-64 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-3.5 shadow-2xl">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <div>
              <p className="text-sm font-bold text-[#071c35]">Live Support</p>
              <p className="text-[11px] text-[#64748b]">{settings.supportHours}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#071c35]"
              aria-label="Close support panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <a
              href={settings.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              Chat on WhatsApp
            </a>
            <a
              href={settings.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-[#e6e6ff] px-3 py-2.5 text-sm font-bold text-[#0000ff] transition hover:bg-[#d8d8ff]"
            >
              <Send className="h-4 w-4 text-[#0000ff]" />
              Message on Telegram
            </a>
            <Link
              href="/support"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-[#e2e8f0] px-3 py-2 text-center text-xs font-semibold text-[#334155] transition hover:bg-[#f8fafc]"
            >
              Visit Help Center &amp; FAQ
            </Link>
          </div>
        </div>
      )}

      {/* Exact 56×56px #0000FF circular headset FAB with soft outer halo */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#0000ff] text-white shadow-[0_8px_24px_rgba(0,0,255,0.4)] ring-[6px] ring-[#0000ff]/15 transition hover:scale-105 hover:bg-[#0000d9]"
        aria-label="Support chat"
      >
        {open ? <X className="h-6 w-6" /> : <Headphones className="h-6 w-6" />}
      </button>
    </div>
  );
}
