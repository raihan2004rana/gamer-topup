"use client";

import React from "react";
import { Download, Megaphone } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppContext";

export function Footer() {
  const { settings } = useApp();

  const triggerInstallHint = () => {
    window.dispatchEvent(new CustomEvent("gt:open-install"));
  };

  return (
    <footer
      className="w-full border-t border-[#eae1d8] bg-[#faf5f0] pt-[26px] pb-[158px] text-[#0f172a]"
      style={{ fontFamily: 'Inter, "Noto Serif Bengali", sans-serif' }}
    >
      <div className="mx-auto max-w-[1320px] px-4">
        {/* Contact & support */}
        <div className="text-center">
          <h3 className="text-base font-extrabold text-[#0f172a]">Contact &amp; support</h3>
          <p className="mt-1 text-xs text-[#64748b]">
            Choose a channel — we respond as soon as we can
          </p>
          <div className="mt-4 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
            <a
              href={settings.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0000ff] px-[22px] py-[11px] text-[14px] font-bold text-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition hover:bg-[#0000d9]"
            >
              <Megaphone className="h-4 w-4" />
              WhatsApp channel
            </a>
            <a
              href={settings.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0000ff] px-[22px] py-[11px] text-[14px] font-bold text-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition hover:bg-[#0000d9]"
            >
              <Megaphone className="h-4 w-4" />
              Telegram channel
            </a>
          </div>
        </div>

        <hr className="my-6 border-[#eae1d8]" />

        {/* Brand + Install card only (exact 1:1 footer structure) */}
        <div className="mx-auto flex max-w-[520px] flex-col gap-3">
          <div className="flex items-center justify-center sm:justify-start">
            <BrandLogo size={32} subtitle />
          </div>

          <div className="flex items-center justify-between gap-2.5 rounded-[12px] border border-[#b3b3ff] bg-[#e6e6ff] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/images/logo.png"
                alt={settings.siteName}
                className="h-9 w-auto max-w-[84px] shrink-0 rounded-lg border border-white/80 bg-white object-contain px-1.5 py-1 shadow-xs"
              />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-extrabold text-[#071c35]">
                  Install {settings.siteName}
                </p>
                <p className="truncate text-[11px] text-[#334155]">
                  One-tap top-ups from home screen
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={triggerInstallHint}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0000ff] px-3 py-1.5 text-[11.5px] font-extrabold text-white transition hover:bg-[#0000d9]"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </button>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-5 text-center text-[11px] font-semibold text-[#64748b]">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <p className="mt-0.5 font-normal">
            All Rights Reserved | Powered by{" "}
            <span className="font-semibold text-[#2563eb]">{settings.siteName}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
