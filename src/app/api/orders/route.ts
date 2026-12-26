import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode, roundMoney } from "@/lib/utils";
import { createOrderSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const orders = await prisma.order.findMany({
      where: {
        userId: user.id,
        ...(status && status !== "ALL" ? { status } : {}),
        ...(q
          ? {
              OR: [
                { orderNumber: { contains: q } },
                { gameTitle: { contains: q } },
                { packageName: { contains: q } },
                { playerUid: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("Orders GET error:", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please log in to complete your top-up order." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const { gameId, packageId, playerUid, zoneId, paymentMethod, senderNumber, trxId } =
      parsed.data;

    const game = await prisma.game.findFirst({
      where: { id: gameId, isActive: true },
    });
    if (!game) {
      return NextResponse.json({ error: "Selected game is unavailable." }, { status: 404 });
    }

    if (game.requiresZoneId && !zoneId?.trim()) {
      return NextResponse.json(
        { error: `${game.zoneLabel || "Zone ID"} is required for ${game.title}.` },
        { status: 400 }
      );
    }

    const pkg = await prisma.package.findFirst({
      where: { id: packageId, gameId: game.id, isActive: true },
    });
    if (!pkg) {
      return NextResponse.json({ error: "Selected package is unavailable." }, { status: 404 });
    }
    if (!pkg.inStock) {
      return NextResponse.json({ error: "This package is currently out of stock." }, { status: 400 });
    }

    const amount = roundMoney(pkg.price);
    const orderNumber = generateCode("GT");

    if (paymentMethod === "WALLET") {
      const result = await prisma.$transaction(async (tx) => {
        const debit = await tx.user.updateMany({
          where: {
            id: user.id,
            walletBalance: { gte: amount },
          },
          data: {
            walletBalance: { decrement: amount },
          },
        });

        if (debit.count !== 1) {
          throw new Error("INSUFFICIENT_BALANCE");
        }

        const updatedUser = await tx.user.findUnique({
          where: { id: user.id },
          select: { walletBalance: true },
        });

        const order = await tx.order.create({
          data: {
            orderNumber,
            userId: user.id,
            gameId: game.id,
            gameTitle: game.title,
            packageId: pkg.id,
            packageName: pkg.name,
            playerUid: playerUid.trim(),
            zoneId: zoneId?.trim() || null,
            amount,
            paymentMethod: "WALLET",
            status: "PENDING",
          },
        });

        await tx.walletTransaction.create({
          data: {
            userId: user.id,
            type: "ORDER_PAYMENT",
            amount: -amount,
            balanceAfter: roundMoney(updatedUser?.walletBalance ?? 0),
            description: `${game.title} — ${pkg.name}`,
            referenceId: order.orderNumber,
          },
        });

        return { order, walletBalance: roundMoney(updatedUser?.walletBalance ?? 0) };
      });

      return NextResponse.json(
        { order: result.order, walletBalance: result.walletBalance },
        { status: 201 }
      );
    }

    // Manual MFS payment (bKash / Nagad / Rocket)
    const normalizedTrx = trxId!.trim().toUpperCase();
    const existingTrx = await prisma.order.findFirst({
      where: {
        trxId: normalizedTrx,
        status: { not: "CANCELLED" },
      },
    });
    if (existingTrx) {
      return NextResponse.json(
        { error: "This Transaction ID (TrxID) has already been submitted." },
        { status: 409 }
      );
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        gameId: game.id,
        gameTitle: game.title,
        packageId: pkg.id,
        packageName: pkg.name,
        playerUid: playerUid.trim(),
        zoneId: zoneId?.trim() || null,
        amount,
        paymentMethod,
        senderNumber: senderNumber!.trim(),
        trxId: normalizedTrx,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      { order, walletBalance: user.walletBalance },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_BALANCE") {
      return NextResponse.json(
        { error: "Insufficient wallet balance. Please add money first or choose bKash/Nagad/Rocket." },
        { status: 400 }
      );
    }
    console.error("Orders POST error:", err);
    return NextResponse.json({ error: "Could not place order. Please try again." }, { status: 500 });
  }
}
