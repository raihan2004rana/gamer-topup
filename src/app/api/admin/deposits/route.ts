import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const deposits = await prisma.depositRequest.findMany({
      where: {
        ...(status && status !== "ALL" ? { status } : {}),
      },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, walletBalance: true } },
        reviewedBy: { select: { name: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 200,
    });

    return NextResponse.json({ deposits });
  } catch (err) {
    console.error("Admin deposits GET error:", err);
    return NextResponse.json({ error: "Failed to load deposits" }, { status: 500 });
  }
}
