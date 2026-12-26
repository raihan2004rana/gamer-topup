import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TopupCheckoutClient } from "@/components/TopupCheckoutClient";

export const dynamic = "force-dynamic";

export default async function GameTopupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const game = await prisma.game.findFirst({
    where: { slug, isActive: true },
    include: {
      packages: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
      },
    },
  });

  if (!game) {
    notFound();
  }

  return <TopupCheckoutClient game={game} />;
}
