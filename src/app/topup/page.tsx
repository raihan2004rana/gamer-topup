import React from "react";
import { Gamepad2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { GamesCatalogClient } from "@/components/GamesCatalogClient";

export const dynamic = "force-dynamic";

export default async function TopupCatalogPage() {
  const games = await prisma.game.findMany({
    where: { isActive: true },
    include: {
      packages: {
        where: { isActive: true, inStock: true },
        select: { price: true },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-[#0c12d9] uppercase">
          <Gamepad2 className="h-3.5 w-3.5" />
          All Game Top-Ups
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Browse Our Game Store
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
          Select any game below to view packages, live BDT pricing, and instant delivery options.
        </p>
      </div>

      <GamesCatalogClient games={games} />
    </div>
  );
}
