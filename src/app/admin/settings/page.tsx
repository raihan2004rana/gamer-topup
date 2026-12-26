"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save, Settings } from "lucide-react";
import { useApp } from "@/components/AppContext";

export default function AdminSettingsPage() {
  const { settings, setSettings, toast } = useApp();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setForm(d.settings);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteName: form.siteName,
          announcementText: form.announcementText,
          announcementEnabled: form.announcementEnabled,
          bkashNumber: form.bkashNumber,
          bkashType: form.bkashType,
          nagadNumber: form.nagadNumber,
          nagadType: form.nagadType,
          rocketNumber: form.rocketNumber,
          rocketType: form.rocketType,
          whatsappUrl: form.whatsappUrl,
          telegramUrl: form.telegramUrl,
          supportEmail: form.supportEmail,
          supportHours: form.supportHours,
          popupEnabled: form.popupEnabled,
          popupImageUrl: form.popupImageUrl,
          popupMessage: form.popupMessage,
          popupButtonText: form.popupButtonText,
          popupButtonUrl: form.popupButtonUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not update settings.", "error");
        return;
      }
      setSettings(data.settings);
      toast("Site settings updated live!", "success");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card space-y-6 rounded-2xl p-6">
      <div className="flex items-center gap-2.5 border-b border-emerald-500/15 pb-4">
        <Settings className="h-5 w-5 text-emerald-400" />
        <div>
          <h2 className="font-display text-xl font-bold text-white">Site Settings</h2>
          <p className="text-xs text-slate-400">
            Changes immediately update the announcement bar, checkout payment numbers, and support
            links.
          </p>
        </div>
      </div>

      {/* Announcement */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
          Announcement Banner & Branding
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Site Name</label>
            <input
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-white">
              <input
                type="checkbox"
                checked={form.announcementEnabled}
                onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })}
                className="h-4 w-4 accent-emerald-500"
              />
              Show scrolling announcement bar
            </label>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Announcement Notice Text
          </label>
          <textarea
            rows={2}
            required
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      {/* Payment Numbers */}
      <div className="space-y-3 border-t border-emerald-500/15 pt-5">
        <h3 className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
          MFS Payment Numbers
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2.5 rounded-xl border border-pink-500/20 bg-pink-500/5 p-4">
            <p className="text-xs font-bold text-pink-300 uppercase">bKash</p>
            <input
              required
              value={form.bkashNumber}
              onChange={(e) => setForm({ ...form, bkashNumber: e.target.value })}
              className="w-full rounded-lg border border-pink-500/25 bg-[#08110e] px-3 py-2 font-mono text-sm text-white outline-none"
            />
            <input
              required
              value={form.bkashType}
              onChange={(e) => setForm({ ...form, bkashType: e.target.value })}
              className="w-full rounded-lg border border-pink-500/25 bg-[#08110e] px-3 py-2 text-xs text-slate-200 outline-none"
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
            <p className="text-xs font-bold text-orange-300 uppercase">Nagad</p>
            <input
              required
              value={form.nagadNumber}
              onChange={(e) => setForm({ ...form, nagadNumber: e.target.value })}
              className="w-full rounded-lg border border-orange-500/25 bg-[#08110e] px-3 py-2 font-mono text-sm text-white outline-none"
            />
            <input
              required
              value={form.nagadType}
              onChange={(e) => setForm({ ...form, nagadType: e.target.value })}
              className="w-full rounded-lg border border-orange-500/25 bg-[#08110e] px-3 py-2 text-xs text-slate-200 outline-none"
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
            <p className="text-xs font-bold text-violet-300 uppercase">Rocket</p>
            <input
              required
              value={form.rocketNumber}
              onChange={(e) => setForm({ ...form, rocketNumber: e.target.value })}
              className="w-full rounded-lg border border-violet-500/25 bg-[#08110e] px-3 py-2 font-mono text-sm text-white outline-none"
            />
            <input
              required
              value={form.rocketType}
              onChange={(e) => setForm({ ...form, rocketType: e.target.value })}
              className="w-full rounded-lg border border-violet-500/25 bg-[#08110e] px-3 py-2 text-xs text-slate-200 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Welcome Promo Popup */}
      <div className="space-y-3 border-t border-emerald-500/15 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
            Welcome Promo Popup (Homepage)
          </h3>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-white">
            <input
              type="checkbox"
              checked={form.popupEnabled}
              onChange={(e) => setForm({ ...form, popupEnabled: e.target.checked })}
              className="h-4 w-4 accent-emerald-500"
            />
            Show popup on site entry
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Popup Banner Image URL
            </label>
            <input
              required
              value={form.popupImageUrl}
              onChange={(e) => setForm({ ...form, popupImageUrl: e.target.value })}
              className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Button Text
            </label>
            <input
              required
              value={form.popupButtonText}
              onChange={(e) => setForm({ ...form, popupButtonText: e.target.value })}
              placeholder="ক্লিক করুন"
              className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Popup Message Text
          </label>
          <textarea
            rows={2}
            required
            value={form.popupMessage}
            onChange={(e) => setForm({ ...form, popupMessage: e.target.value })}
            className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Button Link URL (Telegram / WhatsApp / Promo Page)
          </label>
          <input
            required
            value={form.popupButtonUrl}
            onChange={(e) => setForm({ ...form, popupButtonUrl: e.target.value })}
            placeholder="https://t.me/gamertopupbd"
            className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      {/* Support Links */}
      <div className="space-y-3 border-t border-emerald-500/15 pt-5">
        <h3 className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
          Support Links & Contact Info
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              WhatsApp URL
            </label>
            <input
              required
              value={form.whatsappUrl}
              onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
              className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Telegram URL
            </label>
            <input
              required
              value={form.telegramUrl}
              onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })}
              className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Support Email
            </label>
            <input
              required
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Support Hours
            </label>
            <input
              required
              value={form.supportHours}
              onChange={(e) => setForm({ ...form, supportHours: e.target.value })}
              className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3.5 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end border-t border-emerald-500/15 pt-5">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-400 disabled:opacity-60 emerald-glow"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save All Settings
        </button>
      </div>
    </form>
  );
}
