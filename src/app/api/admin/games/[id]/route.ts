import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { gameSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = gameSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid game data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updateData: Record<string, unknown> = { ...data };
    if (data.slug) {
      updateData.slug = slugify(data.slug);
    }

    const game = await prisma.game.update({
      where: { id },
      data: updateData,
      include: { packages: { orderBy: [{ sortOrder: "asc" }, { price: "asc" }] } },
    });

    return NextResponse.json({ game });
  } catch (err) {
    console.error("Admin game PATCH error:", err);
    return NextResponse.json({ error: "Failed to update game" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const orderCount = await prisma.order.count({ where: { gameId: id } });

    if (orderCount > 0) {
      // Soft-archive to preserve historical order records
      await prisma.game.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        archived: true,
        message: "Game has existing orders so it was deactivated (hidden from storefront).",
      });
    }

    await prisma.game.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Admin game DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete game" }, { status: 500 });
  }
}
