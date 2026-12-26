import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { roundMoney } from "@/lib/utils";
import { adminDepositActionSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, error } = await requireAdmin();
  if (error || !admin) return error!;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = adminDepositActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid action" },
        { status: 400 }
      );
    }

    const { action, adminNote } = parsed.data;
    const targetStatus = action === "APPROVE" ? "APPROVED" : "REJECTED";

    const deposit = await prisma.$transaction(async (tx) => {
      // Atomic guard: only process if currently PENDING
      const claim = await tx.depositRequest.updateMany({
        where: { id, status: "PENDING" },
        data: {
          status: targetStatus,
          adminNote: adminNote || null,
          reviewedById: admin.id,
          reviewedAt: new Date(),
        },
      });

      if (claim.count !== 1) {
        const exists = await tx.depositRequest.findUnique({ where: { id } });
        if (!exists) throw new Error("NOT_FOUND");
        throw new Error("ALREADY_REVIEWED");
      }

      const current = await tx.depositRequest.findUnique({
        where: { id },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, walletBalance: true } },
          reviewedBy: { select: { name: true } },
        },
      });

      if (!current) throw new Error("NOT_FOUND");

      if (action === "APPROVE") {
        const updatedUser = await tx.user.update({
          where: { id: current.userId },
          data: { walletBalance: { increment: roundMoney(current.amount) } },
          select: { walletBalance: true },
        });

        await tx.walletTransaction.create({
          data: {
            userId: current.userId,
            type: "DEPOSIT",
            amount: roundMoney(current.amount),
            balanceAfter: roundMoney(updatedUser.walletBalance),
            description: `Wallet deposit approved (${current.method} • ${current.trxId})`,
            referenceId: current.depositNumber,
          },
        });

        current.user.walletBalance = roundMoney(updatedUser.walletBalance);
      }

      return current;
    });

    return NextResponse.json({ deposit });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Deposit request not found" }, { status: 404 });
    }
    if (err instanceof Error && err.message === "ALREADY_REVIEWED") {
      return NextResponse.json(
        { error: "This deposit request has already been reviewed." },
        { status: 409 }
      );
    }
    console.error("Admin deposit PATCH error:", err);
    return NextResponse.json({ error: "Could not process deposit request" }, { status: 500 });
  }
}
