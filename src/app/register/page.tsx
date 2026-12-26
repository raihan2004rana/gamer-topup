"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppContext";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, toast } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      setUser(data.user);
      toast("Account created successfully!", "success");
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-11rem)] flex-col items-center justify-center bg-[#f5f7fb] px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandLogo size={42} showText={false} />
          <h1 className="mt-4 text-[26px] leading-tight font-black tracking-tight text-[#0f172a]">
            Create account
          </h1>
          <p className="mt-1 text-[14px] text-[#64748b]">Sign up to get started</p>
        </div>

        <div className="rounded-[24px] border border-[#f1f5f9] bg-white p-7 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.08)] sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#dc2626]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-[13px] font-semibold text-[#334155]">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-[14px] text-[#0f172a] placeholder-[#94a3b8] outline-none transition focus:border-[#0000ff] focus:ring-2 focus:ring-[#0000ff]/10"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-[13px] font-semibold text-[#334155]">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-[14px] text-[#0f172a] placeholder-[#94a3b8] outline-none transition focus:border-[#0000ff] focus:ring-2 focus:ring-[#0000ff]/10"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="mb-1.5 block text-[13px] font-semibold text-[#334155]">
                Phone Number (Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="w-full rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-[14px] text-[#0f172a] placeholder-[#94a3b8] outline-none transition focus:border-[#0000ff] focus:ring-2 focus:ring-[#0000ff]/10"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-pw" className="mb-1.5 block text-[13px] font-semibold text-[#334155]">
                  Password
                </label>
                <input
                  id="reg-pw"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars"
                  className="w-full rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-[14px] text-[#0f172a] placeholder-[#94a3b8] outline-none transition focus:border-[#0000ff] focus:ring-2 focus:ring-[#0000ff]/10"
                />
              </div>
              <div>
                <label htmlFor="reg-cpw" className="mb-1.5 block text-[13px] font-semibold text-[#334155]">
                  Confirm
                </label>
                <input
                  id="reg-cpw"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat"
                  className="w-full rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-[14px] text-[#0f172a] placeholder-[#94a3b8] outline-none transition focus:border-[#0000ff] focus:ring-2 focus:ring-[#0000ff]/10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0000ff] py-3.5 text-[15px] font-bold text-white shadow-[0_6px_18px_-4px_rgba(0,0,255,0.4)] transition hover:bg-[#0000d9] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-[13.5px] text-[#64748b]">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#0000ff] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
