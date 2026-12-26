"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit2, Loader2, PackagePlus, Plus, Trash2, X } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { cn, formatBDT } from "@/lib/utils";

interface PkgItem {
  id: string;
  gameId: string;
  name: string;
  description: string | null;
  price: number;
  originalPrice: number | null;
  bonusText: string | null;
  inStock: boolean;
  isActive: boolean;
  sortOrder: number;
}

interface GameItem {
  id: string;
  slug: string;
  title: string;
  category: "FREE_FIRE" | "POPULAR" | "TOPUP" | "MEMBERSHIP" | "GIFT_CARD";
  subtitle: string;
  description: string;
  imageUrl: string;
  bannerUrl: string | null;
  deliveryTime: string;
  requiresZoneId: boolean;
  uidLabel: string;
  uidPlaceholder: string;
  zoneLabel: string | null;
  zonePlaceholder: string | null;
  instructions: string | null;
  badgeText: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  packages: PkgItem[];
  _count?: { orders: number };
}

const EMPTY_GAME = {
  title: "",
  slug: "",
  category: "TOPUP" as "FREE_FIRE" | "POPULAR" | "TOPUP" | "MEMBERSHIP" | "GIFT_CARD",
  subtitle: "",
  description: "",
  imageUrl: "/images/game-ff-uid.svg",
  bannerUrl: "/images/hero-banner-1.jpg",
  deliveryTime: "Instant / 5-15 Mins",
  requiresZoneId: false,
  uidLabel: "Player UID",
  uidPlaceholder: "Enter Player UID",
  zoneLabel: "Zone / Server ID",
  zonePlaceholder: "Enter Zone ID",
  instructions: "",
  badgeText: "",
  isFeatured: true,
  isActive: true,
  sortOrder: 0,
};

export default function AdminGamesPage() {
  const { toast } = useApp();
  const [games, setGames] = useState<GameItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [gameModalOpen, setGameModalOpen] = useState(false);
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [gameForm, setGameForm] = useState(EMPTY_GAME);
  const [savingGame, setSavingGame] = useState(false);

  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgForm, setPkgForm] = useState({
    gameId: "",
    name: "",
    price: "",
    originalPrice: "",
    bonusText: "",
    inStock: true,
    isActive: true,
    sortOrder: 0,
  });
  const [savingPkg, setSavingPkg] = useState(false);

  const loadGames = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/games", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setGames(data.games ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  const openAddGame = () => {
    setEditingGameId(null);
    setGameForm({ ...EMPTY_GAME, sortOrder: games.length + 1 });
    setGameModalOpen(true);
  };

  const openEditGame = (g: GameItem) => {
    setEditingGameId(g.id);
    setGameForm({
      title: g.title,
      slug: g.slug,
      category: g.category,
      subtitle: g.subtitle,
      description: g.description,
      imageUrl: g.imageUrl,
      bannerUrl: g.bannerUrl ?? "",
      deliveryTime: g.deliveryTime,
      requiresZoneId: g.requiresZoneId,
      uidLabel: g.uidLabel,
      uidPlaceholder: g.uidPlaceholder,
      zoneLabel: g.zoneLabel ?? "",
      zonePlaceholder: g.zonePlaceholder ?? "",
      instructions: g.instructions ?? "",
      badgeText: g.badgeText ?? "",
      isFeatured: g.isFeatured,
      isActive: g.isActive,
      sortOrder: g.sortOrder,
    });
    setGameModalOpen(true);
  };

  const saveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGame(true);
    try {
      const url = editingGameId ? `/api/admin/games/${editingGameId}` : "/api/admin/games";
      const method = editingGameId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(gameForm),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save game.", "error");
        return;
      }
      toast(editingGameId ? "Game updated!" : "Game added!", "success");
      setGameModalOpen(false);
      await loadGames();
    } finally {
      setSavingGame(false);
    }
  };

  const deleteGame = async (g: GameItem) => {
    const res = await fetch(`/api/admin/games/${g.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not delete game.", "error");
      return;
    }
    toast(data.message || `Deleted ${g.title}.`, "info");
    await loadGames();
  };

  const openAddPkg = (gameId: string, count: number) => {
    setEditingPkgId(null);
    setPkgForm({
      gameId,
      name: "",
      price: "",
      originalPrice: "",
      bonusText: "",
      inStock: true,
      isActive: true,
      sortOrder: count + 1,
    });
    setPkgModalOpen(true);
  };

  const openEditPkg = (p: PkgItem) => {
    setEditingPkgId(p.id);
    setPkgForm({
      gameId: p.gameId,
      name: p.name,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      bonusText: p.bonusText ?? "",
      inStock: p.inStock,
      isActive: p.isActive,
      sortOrder: p.sortOrder,
    });
    setPkgModalOpen(true);
  };

  const savePkg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPkg(true);
    try {
      const url = editingPkgId ? `/api/admin/packages/${editingPkgId}` : "/api/admin/packages";
      const method = editingPkgId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pkgForm,
          price: Number(pkgForm.price),
          originalPrice: pkgForm.originalPrice ? Number(pkgForm.originalPrice) : null,
          sortOrder: Number(pkgForm.sortOrder),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save package.", "error");
        return;
      }
      toast(editingPkgId ? "Package updated!" : "Package added!", "success");
      setPkgModalOpen(false);
      await loadGames();
    } finally {
      setSavingPkg(false);
    }
  };

  const deletePkg = async (p: PkgItem) => {
    const res = await fetch(`/api/admin/packages/${p.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || "Could not delete package.", "error");
      return;
    }
    toast(data.message || `Deleted ${p.name}.`, "info");
    await loadGames();
  };

  const togglePkgStock = async (p: PkgItem) => {
    const res = await fetch(`/api/admin/packages/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: !p.inStock }),
    });
    if (res.ok) {
      toast(`${p.name} marked ${!p.inStock ? "In Stock" : "Out of Stock"}.`, "info");
      await loadGames();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Games & Packages</h2>
          <p className="text-xs text-slate-600">
            Create or edit games, adjust BDT prices, and toggle stock status live.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddGame}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" />
          Add New Game
        </button>
      </div>

      {loading ? (
        <div className="glass-card flex items-center justify-center rounded-2xl py-20 text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-emerald-400" />
          Loading catalog...
        </div>
      ) : (
        <div className="space-y-5">
          {games.map((g) => (
            <section key={g.id} className="glass-card rounded-2xl p-5">
              <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/15 pb-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <img
                    src={g.imageUrl}
                    alt={g.title}
                    className="h-14 w-14 rounded-xl border border-emerald-500/25 object-cover"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-white">{g.title}</h3>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase",
                          g.isActive
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                            : "border-rose-500/30 bg-rose-500/15 text-rose-300"
                        )}
                      >
                        {g.isActive ? "Active" : "Hidden"}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                        {g.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      /{g.slug} • {g.deliveryTime} • {g.packages.length} packages
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openAddPkg(g.id, g.packages.length)}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <PackagePlus className="h-3.5 w-3.5" />
                    Add Package
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditGame(g)}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteGame(g)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              {/* Packages Grid */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {g.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border p-3",
                      pkg.inStock && pkg.isActive
                        ? "border-emerald-500/15 bg-[#08110e]"
                        : "border-white/10 bg-white/[0.02] opacity-65"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{pkg.name}</p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs">
                        <span className="tabular-nums font-bold text-emerald-400">
                          {formatBDT(pkg.price)}
                        </span>
                        {pkg.bonusText && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            {pkg.bonusText}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => togglePkgStock(pkg)}
                        className={cn(
                          "rounded-lg px-2 py-1 text-[10px] font-bold uppercase",
                          pkg.inStock
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300"
                        )}
                      >
                        {pkg.inStock ? "In Stock" : "Out"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditPkg(pkg)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                        aria-label={`Edit ${pkg.name}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePkg(pkg)}
                        className="rounded-lg p-1.5 text-rose-400/80 hover:bg-rose-500/15 hover:text-rose-300"
                        aria-label={`Delete ${pkg.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Game Modal */}
      {gameModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-500/30 bg-[#0b1612] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {editingGameId ? "Edit Game" : "Add New Game"}
              </h3>
              <button
                type="button"
                onClick={() => setGameModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveGame} className="space-y-3.5 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Title *</label>
                  <input
                    required
                    value={gameForm.title}
                    onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })}
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Slug (optional)
                  </label>
                  <input
                    value={gameForm.slug}
                    onChange={(e) => setGameForm({ ...gameForm, slug: e.target.value })}
                    placeholder="auto-generated"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">Category</label>
                  <select
                    value={gameForm.category}
                    onChange={(e) =>
                      setGameForm({
                        ...gameForm,
                        category: e.target.value as "FREE_FIRE" | "POPULAR" | "TOPUP" | "MEMBERSHIP" | "GIFT_CARD",
                      })
                    }
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  >
                    <option value="POPULAR">Popular Item</option>
                    <option value="FREE_FIRE">Free Fire Topup</option>
                    <option value="TOPUP">UID Top-Up</option>
                    <option value="MEMBERSHIP">Membership</option>
                    <option value="GIFT_CARD">Gift Card</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Delivery Time *
                  </label>
                  <input
                    required
                    value={gameForm.deliveryTime}
                    onChange={(e) => setGameForm({ ...gameForm, deliveryTime: e.target.value })}
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Subtitle *</label>
                <input
                  required
                  value={gameForm.subtitle}
                  onChange={(e) => setGameForm({ ...gameForm, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={gameForm.description}
                  onChange={(e) => setGameForm({ ...gameForm, description: e.target.value })}
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Card Image URL *
                  </label>
                  <input
                    required
                    value={gameForm.imageUrl}
                    onChange={(e) => setGameForm({ ...gameForm, imageUrl: e.target.value })}
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Badge Text
                  </label>
                  <input
                    value={gameForm.badgeText}
                    onChange={(e) => setGameForm({ ...gameForm, badgeText: e.target.value })}
                    placeholder="e.g. HOT, NEW"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={gameForm.requiresZoneId}
                    onChange={(e) =>
                      setGameForm({ ...gameForm, requiresZoneId: e.target.checked })
                    }
                    className="accent-emerald-500"
                  />
                  Requires Zone / Server ID
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={gameForm.isActive}
                    onChange={(e) => setGameForm({ ...gameForm, isActive: e.target.checked })}
                    className="accent-emerald-500"
                  />
                  Active on Storefront
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setGameModalOpen(false)}
                  className="rounded-xl border border-white/15 py-2.5 font-semibold text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingGame}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 font-extrabold text-emerald-950 hover:bg-emerald-400"
                >
                  {savingGame && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Game
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Package Modal */}
      {pkgModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#0b1612] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-white">
                {editingPkgId ? "Edit Package" : "Add Package"}
              </h3>
              <button
                type="button"
                onClick={() => setPkgModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={savePkg} className="space-y-3.5 text-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Package Name *
                </label>
                <input
                  required
                  value={pkgForm.name}
                  onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })}
                  placeholder="e.g. 115 Diamonds"
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none focus:border-emerald-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Price (৳) *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={pkgForm.price}
                    onChange={(e) => setPkgForm({ ...pkgForm, price: e.target.value })}
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Original Price
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={pkgForm.originalPrice}
                    onChange={(e) => setPkgForm({ ...pkgForm, originalPrice: e.target.value })}
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Bonus / Tag
                  </label>
                  <input
                    value={pkgForm.bonusText}
                    onChange={(e) => setPkgForm({ ...pkgForm, bonusText: e.target.value })}
                    placeholder="e.g. Popular"
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={pkgForm.sortOrder}
                    onChange={(e) =>
                      setPkgForm({ ...pkgForm, sortOrder: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-emerald-500/25 bg-[#08110e] px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={pkgForm.inStock}
                    onChange={(e) => setPkgForm({ ...pkgForm, inStock: e.target.checked })}
                    className="accent-emerald-500"
                  />
                  In Stock
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={pkgForm.isActive}
                    onChange={(e) => setPkgForm({ ...pkgForm, isActive: e.target.checked })}
                    className="accent-emerald-500"
                  />
                  Active
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setPkgModalOpen(false)}
                  className="rounded-xl border border-white/15 py-2.5 font-semibold text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPkg}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 font-extrabold text-emerald-950 hover:bg-emerald-400"
                >
                  {savingPkg && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
