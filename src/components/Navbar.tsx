"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Headphones,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  PackageCheck,
  ShieldCheck,
  User as UserIcon,
  Wallet,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { BrandLogo } from "@/components/BrandLogo";
import { formatBDT, cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser, settings, toast } = useApp();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setDropdownOpen(false);
    toast("You have been logged out.", "info");
    router.push("/");
    router.refresh();
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  // Hide notice bar on game detail pages (exact match to live reference!)
  const showNoticeBar =
    settings.announcementEnabled &&
    settings.announcementText &&
    noticeVisible &&
    !pathname.startsWith("/topup/");

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Exact Sticky White Header: 62px, #ffffff, #e2e8f0 bottom border, max-w-[1320px] */}
      <nav className="h-[62px] border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 px-4">
          <Link href="/" className="shrink-0 focus:outline-none">
            <BrandLogo size={34} />
          </Link>

          {/* Right Controls: Wallet pill + Profile avatar circle */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/wallet"
              className="inline-flex h-9 items-center gap-[7px] rounded-full border border-[#e2e8f0] bg-[#f1f5f9] px-3.5 text-[13px] font-bold text-[#071c35] transition hover:border-[#0000ff]/40 hover:bg-[#e6e6ff]/50"
              title="Wallet Balance / Add Fund"
            >
              <Wallet className="h-[14px] w-[14px] text-[#0000ff]" />
              <span className="tabular-nums">{formatBDT(user?.walletBalance ?? 0)}</span>
            </Link>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full focus:outline-none"
                  aria-label="Profile menu"
                >
                  <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#e2e8f0] bg-[#0000ff] text-xs font-extrabold text-white shadow-xs transition hover:bg-[#0000d9]">
                    {initials}
                  </span>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748b] sm:inline" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-xl">
                    <div className="border-b border-[#e5e7eb] bg-[#f8fafc] px-4 py-3">
                      <p className="truncate text-sm font-bold text-[#071c35]">{user.name}</p>
                      <p className="truncate text-xs text-[#64748b]">{user.email}</p>
                      <span
                        className={cn(
                          "mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                          user.role === "ADMIN"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-[#e6e6ff] text-[#0000ff]"
                        )}
                      >
                        {user.role}
                      </span>
                    </div>

                    <div className="p-1.5 text-[13px] font-semibold text-[#334155]">
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-amber-700 transition hover:bg-amber-50"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      )}
                      <Link
                        href="/"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-[#f1f5f9]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#0000ff]" />
                        Dashboard
                      </Link>
                      <Link
                        href="/profile"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-[#f1f5f9]"
                      >
                        <UserIcon className="h-4 w-4 text-[#64748b]" />
                        My Account
                      </Link>
                      <Link
                        href="/orders"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-[#f1f5f9]"
                      >
                        <PackageCheck className="h-4 w-4 text-[#64748b]" />
                        My Orders
                      </Link>
                      <Link
                        href="/wallet"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-[#f1f5f9]"
                      >
                        <Wallet className="h-4 w-4 text-[#64748b]" />
                        Add Balance
                      </Link>
                      <Link
                        href="/support"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-[#f1f5f9]"
                      >
                        <Headphones className="h-4 w-4 text-[#64748b]" />
                        Support
                      </Link>
                    </div>

                    <div className="border-t border-[#e5e7eb] p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-bold text-[#dc2626] transition hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0000ff] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#0000d9]"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Full-width #0000FF Announcement Notice Bar BELOW Header */}
      {showNoticeBar && (
        <div className="w-full bg-[#0000ff] text-white">
          <div className="mx-auto flex min-h-[44px] max-w-[1320px] items-center justify-between gap-3 px-4 py-2">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden pr-2">
              <Megaphone className="h-[14px] w-[14px] shrink-0 text-white" />
              <div className="relative flex-1 overflow-hidden">
                <div className="animate-marquee text-[13.5px] leading-[20px] font-normal text-white">
                  <span className="pr-16">{settings.announcementText}</span>
                  <span className="pr-16" aria-hidden="true">
                    {settings.announcementText}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNoticeVisible(false)}
              className="shrink-0 rounded p-0.5 text-white/85 transition hover:bg-white/15 hover:text-white"
              aria-label="Close notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
