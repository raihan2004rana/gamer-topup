"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppContext";

export function WelcomePopup() {
  const pathname = usePathname();
  const { settings } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname === "/" && settings.popupEnabled) {
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [pathname, settings.popupEnabled]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open || !settings.popupEnabled) return null;

  const isExternal = /^https?:\/\//i.test(settings.popupButtonUrl);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 animate-[fadeIn_0.2s_ease-out]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome Notice"
    >
      {/* Exact 440px white rounded-[24px] popup matching reference */}
      <div
        className="w-full max-w-[440px] overflow-hidden rounded-[24px] border border-black/5 bg-white shadow-[0_20px_25px_-5px_rgba(0,0,0,0.12),0_10px_10px_-5px_rgba(0,0,0,0.05)] animate-[popIn_0.22s_cubic-bezier(0.16,1,0.3,1)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Full uncropped hero banner image on top */}
        <div className="w-full overflow-hidden border-b border-[#e5e7eb] bg-[#f8fafc]">
          <img
            src={settings.popupImageUrl || "/images/hero_banner.jpg"}
            alt={settings.siteName}
            className="block h-auto w-full object-contain"
          />
        </div>

        {/* Message + Close & Blue CTA */}
        <div className="bg-white px-5 pt-4 pb-5">
          <p
            className="mb-5 text-[14px] leading-relaxed font-medium text-[#334155]"
            style={{ fontFamily: 'Lato, "Noto Serif Bengali", sans-serif' }}
          >
            {settings.popupMessage}
          </p>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-[8px] px-[18px] py-[10px] text-[14px] font-bold text-[#475569] transition hover:bg-[#f1f5f9]"
            >
              Close
            </button>
            <a
              href={settings.popupButtonUrl || settings.telegramUrl}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center rounded-[8px] bg-[#0000ff] px-5 py-[10px] text-[14px] font-bold text-white shadow-[0_4px_12px_rgba(0,0,255,0.25)] transition hover:bg-[#0000d9]"
              style={{ fontFamily: 'Lato, "Noto Serif Bengali", sans-serif' }}
            >
              {settings.popupButtonText || "ক্লিক করুন"}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
