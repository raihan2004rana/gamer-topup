"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gift, Home, Plus, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/components/AppContext";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useApp();

  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-50 flex justify-center sm:bottom-3 sm:px-3">
      <nav
        aria-label="Bottom navigation bar"
        style={{
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
        className="pointer-events-auto relative grid h-[72px] w-full grid-cols-5 items-center rounded-t-[20px] border border-[#e5e7eb] bg-white px-[10px] pb-[6px] shadow-[0_-4px_24px_rgba(0,0,0,0.08)] sm:h-[75px] sm:max-w-[500px] sm:rounded-[24px] sm:pb-[8px] sm:shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_10px_10px_-5px_rgba(0,0,0,0.04)]"
      >
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center gap-0.5 text-[11px] font-semibold transition",
            isActive("/") ? "text-[#0000ff]" : "text-[#2b3e50] hover:text-[#0000ff]"
          )}
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/orders"
          className={cn(
            "flex flex-col items-center gap-0.5 text-[11px] font-semibold transition",
            isActive("/orders") ? "text-[#0000ff]" : "text-[#2b3e50] hover:text-[#0000ff]"
          )}
        >
          <ShoppingBag className="h-5 w-5" />
          <span>My Orders</span>
        </Link>

        {/* Raised 66×66px white halo around #0000ff + button */}
        <Link
          href="/wallet"
          className="group relative -mt-8 flex flex-col items-center"
          aria-label="Add Fund"
        >
          <span className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-white shadow-[0_6px_18px_rgba(0,0,0,0.12)] sm:h-[66px] sm:w-[66px]">
            <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#0000ff] text-white shadow-[0_6px_16px_rgba(0,0,255,0.35)] transition group-hover:scale-105 group-hover:bg-[#0000d9]">
              <Plus className="h-6 w-6 stroke-[2.8]" />
            </span>
          </span>
          <span
            className={cn(
              "-mt-0.5 text-[11px] font-semibold",
              isActive("/wallet") ? "text-[#0000ff]" : "text-[#2b3e50]"
            )}
          >
            Add Fund
          </span>
        </Link>

        <Link
          href="/topup/free-spin"
          className={cn(
            "flex flex-col items-center gap-0.5 text-[11px] font-semibold transition",
            isActive("/topup/free-spin") ? "text-[#0000ff]" : "text-[#2b3e50] hover:text-[#0000ff]"
          )}
        >
          <Gift className="h-5 w-5" />
          <span>Free Spin</span>
        </Link>

        <Link
          href={user ? "/profile" : "/login"}
          className={cn(
            "flex flex-col items-center gap-0.5 text-[11px] font-semibold transition",
            isActive("/profile") || isActive("/login")
              ? "text-[#0000ff]"
              : "text-[#2b3e50] hover:text-[#0000ff]"
          )}
        >
          {user && initials ? (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0000ff] text-[10px] font-extrabold text-white">
              {initials}
            </span>
          ) : (
            <User className="h-5 w-5" />
          )}
          <span>Account</span>
        </Link>
      </nav>
    </div>
  );
}
