import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const q = searchParams.get("q")?.trim();

    const games = await prisma.game.findMany({
      where: {
        isActive: true,
        ...(category && category !== "ALL" ? { category } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { subtitle: { contains: q } },
              ],
            }
          : {}),
      },
      include: {
        packages: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
        },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ games });
  } catch (err) {
    console.error("Games GET error:", err);
    return NextResponse.json({ error: "Failed to load games" }, { status: 500 });
  }
}
