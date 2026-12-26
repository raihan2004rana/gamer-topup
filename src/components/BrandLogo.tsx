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
        src="/images/logo.png"
        alt="Logo"
        style={{ height: `${size}px` }}
        className="block w-auto max-w-[170px] shrink-0 object-contain"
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
