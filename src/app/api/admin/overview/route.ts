import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const [
      completedRevenue,
      pendingOrdersCount,
      totalOrdersCount,
      pendingDepositsCount,
      totalUsersCount,
      recentOrders,
      recentDeposits,
    ] = await Promise.all([
      prisma.order.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amount: true },
      }),
      prisma.order.count({
        where: { status: { in: ["PENDING", "PROCESSING"] } },
      }),
      prisma.order.count(),
      prisma.depositRequest.count({ where: { status: "PENDING" } }),
      prisma.user.count(),
      prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
      prisma.depositRequest.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalRevenue: completedRevenue._sum.amount ?? 0,
        pendingOrders: pendingOrdersCount,
        totalOrders: totalOrdersCount,
        pendingDeposits: pendingDepositsCount,
        totalUsers: totalUsersCount,
      },
      recentOrders,
      recentDeposits,
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
