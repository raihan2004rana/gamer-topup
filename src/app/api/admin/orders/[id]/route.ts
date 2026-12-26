import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { roundMoney } from "@/lib/utils";
import { adminOrderUpdateSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = adminOrderUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order update" },
        { status: 400 }
      );
    }

    const { status, adminNote } = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({ where: { id } });
      if (!existing) {
        throw new Error("NOT_FOUND");
      }

      let refunded = existing.refunded;
      let refundedAmount = 0;

      // Auto-refund wallet atomically when transitioning a wallet-paid order to CANCELLED
      if (
        status === "CANCELLED" &&
        existing.paymentMethod === "WALLET" &&
        !existing.refunded
      ) {
        const claimRefund = await tx.order.updateMany({
          where: { id, refunded: false },
          data: { refunded: true },
        });

        if (claimRefund.count === 1) {
          const updatedUser = await tx.user.update({
            where: { id: existing.userId },
            data: { walletBalance: { increment: roundMoney(existing.amount) } },
            select: { walletBalance: true },
          });

          await tx.walletTransaction.create({
            data: {
              userId: existing.userId,
              type: "ORDER_REFUND",
              amount: roundMoney(existing.amount),
              balanceAfter: roundMoney(updatedUser.walletBalance),
              description: `Refund for cancelled order ${existing.orderNumber} (${existing.gameTitle})`,
              referenceId: existing.orderNumber,
            },
          });

          refunded = true;
          refundedAmount = roundMoney(existing.amount);
        }
      }

      const updated = await tx.order.update({
        where: { id },
        data: {
          status,
          adminNote: adminNote !== undefined ? adminNote || null : existing.adminNote,
          refunded,
        },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
        },
      });

      return { order: updated, refundedAmount };
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    console.error("Admin order PATCH error:", err);
    return NextResponse.json({ error: "Could not update order" }, { status: 500 });
  }
}
