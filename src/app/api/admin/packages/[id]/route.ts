import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { roundMoney } from "@/lib/utils";
import { packageSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = packageSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid package data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const pkg = await prisma.package.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined ? { description: data.description || null } : {}),
        ...(data.price !== undefined ? { price: roundMoney(data.price) } : {}),
        ...(data.originalPrice !== undefined
          ? { originalPrice: data.originalPrice ? roundMoney(data.originalPrice) : null }
          : {}),
        ...(data.bonusText !== undefined ? { bonusText: data.bonusText || null } : {}),
        ...(data.inStock !== undefined ? { inStock: data.inStock } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });

    return NextResponse.json({ package: pkg });
  } catch (err) {
    console.error("Admin package PATCH error:", err);
    return NextResponse.json({ error: "Failed to update package" }, { status: 500 });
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
    const orderCount = await prisma.order.count({ where: { packageId: id } });

    if (orderCount > 0) {
      await prisma.package.update({
        where: { id },
        data: { isActive: false, inStock: false },
      });
      return NextResponse.json({
        archived: true,
        message: "Package has existing orders so it was deactivated.",
      });
    }

    await prisma.package.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Admin package DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete package" }, { status: 500 });
  }
}
