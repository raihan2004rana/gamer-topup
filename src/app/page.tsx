import React from "react";
import { prisma } from "@/lib/prisma";
import { HeroCarousel } from "@/components/HeroCarousel";
import { CompactGameCard } from "@/components/CompactGameCard";
import { SectionHeading } from "@/components/SectionHeading";
import { RecentOrdersLive } from "@/components/RecentOrdersLive";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [games, recentOrders] = await Promise.all([
    prisma.game.findMany({
      where: { isActive: true, category: { in: ["POPULAR", "FREE_FIRE"] } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.order.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        gameTitle: true,
        packageName: true,
        amount: true,
        status: true,
        user: { select: { name: true } },
      },
    }),
  ]);

  const popularGames = games.filter((g) => g.category === "POPULAR" && g.slug !== "free-spin");
  const freeFireGames = games.filter((g) => g.category === "FREE_FIRE");

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-4 pb-12">
      {/* Clean single hero banner */}
      <HeroCarousel />

      {/* Section 1: Popular Item (3 cards: মিষ্টি বক্স, Prime Users, Free Spin) */}
      <section aria-labelledby="popular-item-heading">
        <SectionHeading id="popular-item-heading" title="Popular Item" />
        <div className="mt-4 grid grid-cols-3 gap-2.5 md:grid-cols-4 md:gap-5 lg:grid-cols-5">
          {popularGames.map((game) => (
            <CompactGameCard
              key={game.id}
              href={`/topup/${game.slug}`}
              title={game.title}
              imageUrl={game.imageUrl}
            />
          ))}
          <CompactGameCard
            href="/topup/free-spin"
            title="Free Spin"
            imageUrl="/images/free%20spin.jpg"
          />
        </div>
      </section>

      {/* Section 2: Free Fire Topup (6 cards: wraps 5 + 1 on desktop) */}
      <section aria-labelledby="ff-topup-heading">
        <SectionHeading id="ff-topup-heading" title="Free Fire Topup" />
        <div className="mt-4 grid grid-cols-3 gap-2.5 md:grid-cols-4 md:gap-5 lg:grid-cols-5">
          {freeFireGames.map((game) => (
            <CompactGameCard
              key={game.id}
              href={`/topup/${game.slug}`}
              title={game.title}
              imageUrl={game.imageUrl}
            />
          ))}
        </div>
      </section>

      {/* Recent Orders Live Card */}
      <RecentOrdersLive
        orders={recentOrders.map((o) => ({
          ...o,
          status: o.status as "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED",
        }))}
      />
    </div>
  );
}
