"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function addToCart(productId: string, quantity: number = 1) {
  const session = await getSession();
  if (!session) return { error: "请先登录" };

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });
  if (!product || product.stock < 1) return { error: "商品不存在或库存不足" };

  const qty = Math.min(Math.max(1, quantity), product.stock);

  await prisma.cartItem.upsert({
    where: {
      userId_productId: { userId: session.id, productId },
    },
    create: {
      userId: session.id,
      productId,
      quantity: qty,
    },
    update: {
      quantity: { increment: qty },
    },
  });

  revalidatePath("/cart");
  return { success: true };
}

export async function updateCartQuantity(cartItemId: string, quantity: number) {
  const session = await getSession();
  if (!session) return;

  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId: session.id },
    include: { product: true },
  });
  if (!item || quantity < 1) return;
  const qty = Math.min(quantity, item.product.stock);

  await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity: qty },
  });
  revalidatePath("/cart");
}

export async function removeCartItem(cartItemId: string) {
  const session = await getSession();
  if (!session) return;

  await prisma.cartItem.deleteMany({
    where: { id: cartItemId, userId: session.id },
  });
  revalidatePath("/cart");
}
