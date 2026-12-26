import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { roundMoney } from "@/lib/utils";
import { packageSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = packageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid package data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const pkg = await prisma.package.create({
      data: {
        gameId: data.gameId,
        name: data.name,
        description: data.description || null,
        price: roundMoney(data.price),
        originalPrice: data.originalPrice ? roundMoney(data.originalPrice) : null,
        bonusText: data.bonusText || null,
        inStock: data.inStock,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
    });

    return NextResponse.json({ package: pkg }, { status: 201 });
  } catch (err) {
    console.error("Admin packages POST error:", err);
    return NextResponse.json({ error: "Failed to create package" }, { status: 500 });
  }
}
