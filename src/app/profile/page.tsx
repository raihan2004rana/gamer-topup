"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound, Loader2, Save, ShieldCheck, User as UserIcon, Wallet } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { formatBDT } from "@/lib/utils";

export default function ProfilePage() {
  const { user, setUser, refreshUser, toast } = useApp();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    refreshUser().then((u) => {
      if (u) {
        setName(u.name);
        setPhone(u.phone ?? "");
      }
    });
  }, [refreshUser]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not update profile.", "error");
        return;
      }
      setUser(data.user);
      toast("Profile updated successfully!", "success");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast("New passwords do not match.", "error");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not change password.", "error");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast("Password changed successfully!", "success");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Card */}
      <div className="glass-card flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 font-display text-2xl font-black text-emerald-950">
            {user?.name?.charAt(0).toUpperCase() ?? "G"}
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white">{user?.name}</h1>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 uppercase">
              <ShieldCheck className="h-3 w-3" />
              {user?.role ?? "USER"} Account
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/wallet"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Wallet className="h-4 w-4" />
            <span className="tabular-nums">{formatBDT(user?.walletBalance ?? 0, true)}</span>
          </Link>
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-xl bg-amber-500/20 px-4 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/30"
            >
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Account Details */}
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-white">Account Details</h2>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email ?? ""}
                className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                Phone Number (BD)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-white">Change Password</h2>
          </div>

          <form onSubmit={handlePasswordSave} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300 uppercase">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-60"
            >
              {savingPassword ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              Update Password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
