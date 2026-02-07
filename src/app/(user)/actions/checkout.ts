"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

function generateOrderNo() {
  return "O" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export async function submitOrder(params: {
  lines: { productId: string; name: string; price: number; quantity: number }[];
  fromCart: boolean;
  cartIds: string[];
}): Promise<{ error?: string }> {
  const session = await getSession();
  if (!session) return { error: "请先登录" };

  if (params.lines.length === 0) return { error: "无商品" };

  const orderNo = generateOrderNo();
  let totalAmount = 0;
  const orderItems: { productId: string; productName: string; price: number; quantity: number; amount: number }[] = [];

  for (const line of params.lines) {
    const amount = line.price * line.quantity;
    totalAmount += amount;
    orderItems.push({
      productId: line.productId,
      productName: line.name,
      price: line.price,
      quantity: line.quantity,
      amount,
    });
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderNo,
        userId: session.id,
        totalAmount,
        status: "paid",
      },
    });
    await tx.orderItem.createMany({
      data: orderItems.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        amount: item.amount,
      })),
    });
    for (const item of orderItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
    if (params.fromCart && params.cartIds.length > 0) {
      await tx.cartItem.deleteMany({
        where: { id: { in: params.cartIds }, userId: session.id },
      });
    }
  });

  revalidatePath("/cart");
  revalidatePath("/orders");
  return {};
}
