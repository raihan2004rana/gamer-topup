"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "USER" | "ADMIN";
  walletBalance: number;
}

export interface ClientSiteSettings {
  siteName: string;
  announcementText: string;
  announcementEnabled: boolean;
  bkashNumber: string;
  bkashType: string;
  nagadNumber: string;
  nagadType: string;
  rocketNumber: string;
  rocketType: string;
  whatsappUrl: string;
  telegramUrl: string;
  supportEmail: string;
  supportHours: string;
  popupEnabled: boolean;
  popupImageUrl: string;
  popupMessage: string;
  popupButtonText: string;
  popupButtonUrl: string;
}

interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

interface AppContextValue {
  user: ClientUser | null;
  setUser: React.Dispatch<React.SetStateAction<ClientUser | null>>;
  refreshUser: () => Promise<ClientUser | null>;
  settings: ClientSiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<ClientSiteSettings>>;
  toast: (message: string, type?: "success" | "error" | "info") => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  initialUser,
  initialSettings,
  children,
}: {
  initialUser: ClientUser | null;
  initialSettings: ClientSiteSettings;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<ClientUser | null>(initialUser);
  const [settings, setSettings] = useState<ClientSiteSettings>(initialSettings);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshUser = useCallback(async (): Promise<ClientUser | null> => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return null;
      const data = await res.json();
      setUser(data.user ?? null);
      return data.user ?? null;
    } catch {
      return null;
    }
  }, []);

  return (
    <AppContext.Provider value={{ user, setUser, refreshUser, settings, setSettings, toast }}>
      {children}

      {/* Global Toast Container */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-20 right-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md transition-all ${
              t.type === "success"
                ? "border-emerald-500/40 bg-[#0b1f18]/95 text-emerald-100"
                : t.type === "error"
                ? "border-rose-500/40 bg-[#230c14]/95 text-rose-100"
                : "border-sky-500/40 bg-[#0b1924]/95 text-sky-100"
            }`}
          >
            {t.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : t.type === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
            )}
            <p className="flex-1 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 text-white/50 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
