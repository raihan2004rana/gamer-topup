import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode, roundMoney } from "@/lib/utils";
import { createDepositSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [deposits, transactions] = await Promise.all([
      prisma.depositRequest.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      prisma.walletTransaction.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      walletBalance: user.walletBalance,
      deposits,
      transactions,
    });
  } catch (err) {
    console.error("Wallet GET error:", err);
    return NextResponse.json({ error: "Failed to load wallet data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in to add money." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createDepositSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid deposit request" },
        { status: 400 }
      );
    }

    const { method, amount, senderNumber, trxId } = parsed.data;
    const normalizedTrx = trxId.trim().toUpperCase();

    const duplicate = await prisma.depositRequest.findFirst({
      where: {
        trxId: normalizedTrx,
        status: { not: "REJECTED" },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        { error: "This Transaction ID (TrxID) has already been submitted." },
        { status: 409 }
      );
    }

    const deposit = await prisma.depositRequest.create({
      data: {
        depositNumber: generateCode("DEP"),
        userId: user.id,
        method,
        amount: roundMoney(amount),
        senderNumber: senderNumber.trim(),
        trxId: normalizedTrx,
        status: "PENDING",
      },
    });

    return NextResponse.json({ deposit }, { status: 201 });
  } catch (err) {
    console.error("Wallet deposit POST error:", err);
    return NextResponse.json(
      { error: "Failed to submit deposit request." },
      { status: 500 }
    );
  }
}
