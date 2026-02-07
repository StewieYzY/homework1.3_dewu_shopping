"use server";

import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 10;

export async function getOrdersPage(params: {
  page: number;
  status?: string;
}) {
  const { getSession } = await import("@/lib/auth");
  const session = await getSession();
  if (!session) return { orders: [], totalCount: 0, pageSize: PAGE_SIZE };

  const { page, status } = params;
  const skip = (Math.max(1, page) - 1) * PAGE_SIZE;

  const where = { userId: session.id };
  if (status) (where as Record<string, unknown>).status = status;

  const [orders, totalCount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
      include: {
        orderItems: { take: 3 },
      },
    }),
    prisma.order.count({ where }),
  ]);

  const ordersWithItems = orders.map((o) => ({
    id: o.id,
    orderNo: o.orderNo,
    totalAmount: Number(o.totalAmount),
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    items: o.orderItems.map((i) => ({
      productName: i.productName,
      price: Number(i.price),
      quantity: i.quantity,
      amount: Number(i.amount),
    })),
  }));

  return {
    orders: ordersWithItems,
    totalCount,
    pageSize: PAGE_SIZE,
  };
}

export async function getOrderDetail(orderId: string, userId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { orderItems: true },
  });
  if (!order) return null;
  return {
    id: order.id,
    orderNo: order.orderNo,
    userId: order.userId,
    totalAmount: Number(order.totalAmount),
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    items: order.orderItems.map((i) => ({
      productName: i.productName,
      price: Number(i.price),
      quantity: i.quantity,
      amount: Number(i.amount),
    })),
  };
}
