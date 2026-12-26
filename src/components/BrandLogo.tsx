import React from "react";

export function BrandLogo({
  size = 36,
  showText = true,
  subtitle = false,
}: {
  size?: number;
  showText?: boolean;
  subtitle?: boolean;
  dark?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/logo%20(1).png"
        alt="Logo"
        style={{ height: `${size}px` }}
        className="w-auto max-w-[160px] shrink-0 object-contain"
      />
      {showText && subtitle && (
        <span className="flex flex-col leading-tight">
          <span className="text-[11px] font-medium text-[#64748b]">
            Fast &amp; Secure Game Top-Up
          </span>
        </span>
      )}
    </span>
  );
}
