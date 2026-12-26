"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useApp } from "@/components/AppContext";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser, toast } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextPath = searchParams.get("next") || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }

      setUser(data.user);
      toast(`Welcome back, ${data.user.name}!`, "success");
      router.push(data.user.role === "ADMIN" && nextPath === "/" ? "/admin" : nextPath);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-11rem)] flex-col items-center justify-center bg-[#f5f7fb] px-4 py-12">
      <div className="w-full max-w-[400px]">
        {/* Centered logo + heading OUTSIDE card (exact match to screenshot) */}
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandLogo size={42} showText={false} />
          <h1 className="mt-4 text-[26px] leading-tight font-black tracking-tight text-[#0f172a]">
            Welcome back
          </h1>
          <p className="mt-1 text-[14px] text-[#64748b]">Sign in to your account</p>
        </div>

        {/* Crisp white rounded-[24px] card */}
        <div className="rounded-[24px] border border-[#f1f5f9] bg-white p-7 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.08)] sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#dc2626]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-[13px] font-semibold text-[#334155]"
              >
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-[14px] text-[#0f172a] placeholder-[#94a3b8] outline-none transition focus:border-[#0000ff] focus:ring-2 focus:ring-[#0000ff]/10"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[13px] font-semibold text-[#334155]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPw ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 pr-11 text-[14px] text-[#0f172a] placeholder-[#94a3b8] outline-none transition focus:border-[#0000ff] focus:ring-2 focus:ring-[#0000ff]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#64748b] transition hover:text-[#0f172a]"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-0.5">
              <Link
                href="/support"
                className="text-[12.5px] font-bold text-[#0000ff] hover:underline"
              >
                Forget Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0000ff] py-3.5 text-[15px] font-bold text-white shadow-[0_6px_18px_-4px_rgba(0,0,255,0.4)] transition hover:bg-[#0000d9] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>

        {/* Outside footer link */}
        <p className="mt-6 text-center text-[13.5px] text-[#64748b]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-[#0000ff] hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#64748b]">Loading...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
