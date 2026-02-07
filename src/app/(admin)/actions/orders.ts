"use server";

import { prisma } from "@/lib/prisma";

const ADMIN_PAGE_SIZE = 10;

export async function getAdminOrderStats() {
  const [orderCount, paidSum] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      where: { status: { in: ["paid", "completed"] } },
      _sum: { totalAmount: true },
    }),
  ]);
  return {
    orderCount,
    totalAmount: paidSum._sum.totalAmount ?? 0,
  };
}

export async function getAdminOrders(params: {
  page: number;
  status?: string;
  startTime?: string;
  endTime?: string;
}) {
  const page = Math.max(1, params.page);
  const skip = (page - 1) * ADMIN_PAGE_SIZE;

  const where: { status?: string; createdAt?: { gte?: Date; lte?: Date } } = {};
  if (params.status?.trim()) {
    where.status = params.status.trim();
  }
  if (params.startTime?.trim() || params.endTime?.trim()) {
    where.createdAt = {};
    if (params.startTime?.trim()) {
      where.createdAt.gte = new Date(params.startTime.trim());
    }
    if (params.endTime?.trim()) {
      where.createdAt.lte = new Date(params.endTime.trim());
    }
  }

  const [orders, totalCount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true,
        orderNo: true,
        userId: true,
        totalAmount: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders: orders.map((o) => ({
      ...o,
      totalAmount: Number(o.totalAmount),
    })),
    totalCount,
    pageSize: ADMIN_PAGE_SIZE,
    page,
  };
}

export async function getAdminOrderDetail(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderItems: true },
  });
  if (!order) return null;
  return {
    id: order.id,
    orderNo: order.orderNo,
    userId: order.userId,
    totalAmount: Number(order.totalAmount),
    status: order.status,
    createdAt: order.createdAt,
    items: order.orderItems.map((i) => ({
      productName: i.productName,
      price: Number(i.price),
      quantity: i.quantity,
      amount: Number(i.amount),
    })),
  };
}
