import React from "react";
import Link from "next/link";

export interface CompactCardProps {
  href: string;
  title: string;
  imageUrl: string;
}

export function CompactGameCard({ href, title, imageUrl }: CompactCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-[10px] border border-[#b2becd] bg-white shadow-[0_4px_10px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0000ff] hover:shadow-[0_10px_20px_-10px_rgba(0,0,255,0.2)]"
    >
      {/* Pure 1:1 square artwork — zero HTML overlay badges */}
      <div className="aspect-square w-full overflow-hidden bg-[#f8fafc]">
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      {/* Centered bold title box */}
      <div className="flex min-h-[42px] items-center justify-center bg-white px-2 py-3 text-center">
        <h3 className="line-clamp-2 text-[12px] leading-[16px] font-bold text-[#071c35] transition-colors group-hover:text-[#0000ff] sm:text-[13px] sm:leading-[16.9px]">
          {title}
        </h3>
      </div>
    </Link>
  );
}
