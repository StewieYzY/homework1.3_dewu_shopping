"use server";

import { prisma } from "@/lib/prisma";

const ADMIN_PAGE_SIZE = 10;

export async function getAdminUsers(params: {
  page: number;
  userId?: string;
  phone?: string;
}) {
  const page = Math.max(1, params.page);
  const skip = (page - 1) * ADMIN_PAGE_SIZE;

  const where: { userUserId?: string; phone?: { contains: string } } = {};
  if (params.userId?.trim()) {
    where.userUserId = params.userId.trim();
  }
  if (params.phone?.trim()) {
    where.phone = { contains: params.phone.trim() };
  }

  const [users, totalCount] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true,
        userUserId: true,
        phone: true,
        nickname: true,
        address: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    totalCount,
    pageSize: ADMIN_PAGE_SIZE,
    page,
  };
}
