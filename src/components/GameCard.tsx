import React from "react";
import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";
import { formatBDT } from "@/lib/utils";

export interface GameCardData {
  id: string;
  slug: string;
  title: string;
  category: string;
  subtitle: string;
  imageUrl: string;
  deliveryTime: string;
  badgeText: string | null;
  packages: { price: number }[];
}

export function GameCard({ game }: { game: GameCardData }) {
  const minPrice =
    game.packages.length > 0 ? Math.min(...game.packages.map((p) => p.price)) : null;

  return (
    <Link
      href={`/topup/${game.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-emerald-500/18 bg-[#0c1612] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/55 hover:shadow-[0_14px_34px_-12px_rgba(16,185,129,0.38)]"
    >
      {/* Artwork */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#060d0a]">
        <img
          src={game.imageUrl}
          alt={game.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1612] via-transparent to-transparent opacity-60" />

        {game.badgeText && (
          <span className="absolute top-2.5 left-2.5 rounded-full border border-emerald-300/35 bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-emerald-950 uppercase shadow-lg">
            {game.badgeText}
          </span>
        )}

        <span className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/35 bg-[#07110e]/85 text-emerald-300 backdrop-blur-sm transition group-hover:bg-emerald-500 group-hover:text-emerald-950">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <h3 className="font-display line-clamp-1 text-sm font-bold text-white transition group-hover:text-emerald-300 sm:text-base">
          {game.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{game.subtitle}</p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-emerald-500/12 pt-2.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300/90">
            <Zap className="h-3 w-3" />
            <span className="truncate max-w-[90px] sm:max-w-none">{game.deliveryTime.split("/")[0].trim()}</span>
          </span>
          {minPrice !== null && (
            <span className="tabular-nums text-xs font-bold text-white sm:text-sm">
              From <span className="text-emerald-400">{formatBDT(minPrice)}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
