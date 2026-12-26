"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, Share, Smartphone, X } from "lucide-react";
import { useApp } from "@/components/AppContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallAppBanner() {
  const pathname = usePathname();
  const { settings, toast } = useApp();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      toast(`${settings.siteName} App installed!`, "success");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [settings.siteName, toast]);

  useEffect(() => {
    const handleExternalTrigger = async () => {
      if (deferredPrompt) {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === "accepted") setIsInstalled(true);
        setDeferredPrompt(null);
      } else {
        setShowGuide(true);
      }
    };
    window.addEventListener("gt:open-install", handleExternalTrigger);
    return () => window.removeEventListener("gt:open-install", handleExternalTrigger);
  }, [deferredPrompt]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") setIsInstalled(true);
      setDeferredPrompt(null);
      return;
    }
    setShowGuide(true);
  };

  const hideFloating = isInstalled || dismissed || pathname.startsWith("/admin");

  return (
    <>
      {/* Exact floating #0000FF install bar hovering above the bottom dock across pages */}
      {!hideFloating && (
        <div className="pointer-events-none fixed right-0 bottom-[102px] left-0 z-[45] flex justify-center px-3 sm:bottom-[108px]">
          <div className="pointer-events-auto flex w-full max-w-[480px] items-center justify-between gap-3 rounded-[12px] bg-[#0000ff] px-[15px] py-[10px] text-white shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3)]">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-xs">
                <img
                  src="/images/logo.png"
                  alt={settings.siteName}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[14px] leading-tight font-black tracking-wide text-white uppercase">
                  {settings.siteName}
                </p>
                <p className="truncate text-[12px] leading-tight text-white/85">
                  Add to home screen.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={handleInstallClick}
                className="rounded-lg bg-white px-4 py-1.5 text-[12.5px] font-extrabold text-[#0000ff] shadow-xs transition hover:bg-blue-50"
              >
                Install
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="rounded p-0.5 text-white/80 transition hover:bg-white/15 hover:text-white"
                aria-label="Dismiss install banner"
              >
                <X className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fallback guide modal for iOS Safari / browsers without auto prompt */}
      {showGuide && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-[24px] border border-[#e5e7eb] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/logo.png"
                  alt={settings.siteName}
                  className="h-9 w-auto max-w-[90px] rounded-xl border border-[#e2e8f0] bg-white object-contain px-1.5 py-1"
                />
                <h3 className="text-lg font-extrabold text-[#071c35]">
                  Install {settings.siteName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="mt-4 space-y-2.5 text-sm text-[#334155]">
                <li className="flex items-start gap-2.5">
                  <Share className="mt-0.5 h-4 w-4 shrink-0 text-[#0000ff]" />
                  <span>
                    Tap the <strong>Share</strong> icon in Safari&apos;s bottom bar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#0000ff]" />
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Download className="mt-0.5 h-4 w-4 shrink-0 text-[#0000ff]" />
                  <span>
                    Tap <strong>Add</strong> in the top-right corner to install!
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-[#334155]">
                <li>
                  1. Open your browser menu (<strong>⋮</strong> in Chrome / Edge).
                </li>
                <li>
                  2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </li>
                <li>
                  3. Launch <strong>{settings.siteName}</strong> anytime with one tap!
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-full bg-[#0000ff] py-2.5 text-sm font-extrabold text-white hover:bg-[#0000d9]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
