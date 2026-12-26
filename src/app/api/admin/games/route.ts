import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { gameSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const games = await prisma.game.findMany({
      include: {
        packages: {
          orderBy: [{ sortOrder: "asc" }, { price: "asc" }],
        },
        _count: { select: { orders: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ games });
  } catch (err) {
    console.error("Admin games GET error:", err);
    return NextResponse.json({ error: "Failed to load games" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = gameSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid game data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug = slugify(data.slug || data.title);
    const existing = await prisma.game.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: "A game with this slug already exists." }, { status: 409 });
    }

    const game = await prisma.game.create({
      data: {
        title: data.title,
        slug,
        category: data.category,
        subtitle: data.subtitle,
        description: data.description,
        imageUrl: data.imageUrl,
        bannerUrl: data.bannerUrl || null,
        deliveryTime: data.deliveryTime,
        requiresZoneId: data.requiresZoneId,
        uidLabel: data.uidLabel,
        uidPlaceholder: data.uidPlaceholder,
        zoneLabel: data.zoneLabel || "Zone / Server ID",
        zonePlaceholder: data.zonePlaceholder || "Enter Zone ID",
        instructions: data.instructions || null,
        badgeText: data.badgeText || null,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
      include: { packages: true },
    });

    return NextResponse.json({ game }, { status: 201 });
  } catch (err) {
    console.error("Admin games POST error:", err);
    return NextResponse.json({ error: "Failed to create game" }, { status: 500 });
  }
}
