"use client";

import React, { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { GameCard, GameCardData } from "@/components/GameCard";
import { CATEGORY_LABELS, cn } from "@/lib/utils";

const CATEGORIES = ["ALL", "TOPUP", "MEMBERSHIP", "GIFT_CARD"];

export function GamesCatalogClient({ games }: { games: GameCardData[] }) {
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return games.filter((g) => {
      const catMatch = category === "ALL" || g.category === category;
      const textMatch =
        !q || g.title.toLowerCase().includes(q) || g.subtitle.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [games, category, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-semibold transition sm:text-sm",
                category === cat
                  ? "border-emerald-400 bg-emerald-500 text-emerald-950 shadow-md shadow-emerald-950/50"
                  : "border-emerald-500/20 bg-[#0d1713] text-slate-300 hover:border-emerald-400/50 hover:text-emerald-200"
              )}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-400/70" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search games (Free Fire, PUBG...)"
            className="w-full rounded-xl border border-emerald-500/20 bg-[#0d1713] py-2 pr-3.5 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <Sparkles className="mb-3 h-8 w-8 text-emerald-400/60" />
          <p className="font-display text-lg font-bold text-white">No games matched your search</p>
          <p className="mt-1 text-sm text-slate-400">
            Try switching categories or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("ALL");
              setSearch("");
            }}
            className="mt-4 rounded-xl bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            Show All Games
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
