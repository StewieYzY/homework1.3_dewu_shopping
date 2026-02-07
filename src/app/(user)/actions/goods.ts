"use server";

import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 6;

type PriceRange = "" | "0-50" | "50-100" | "100+";

function priceWhere(priceRange: PriceRange) {
  if (!priceRange) return undefined;
  if (priceRange === "0-50") return { price: { gte: 0, lt: 50 } };
  if (priceRange === "50-100") return { price: { gte: 50, lt: 100 } };
  if (priceRange === "100+") return { price: { gte: 100 } };
  return undefined;
}

export async function getGoodsPage(params: {
  page: number;
  q?: string;
  categoryId?: string;
  priceRange?: string;
}) {
  const { page, q, categoryId, priceRange } = params;
  const skip = (Math.max(1, page) - 1) * PAGE_SIZE;

  const where = {
    stock: { gt: 0 },
    ...(q?.trim()
      ? { name: { contains: q.trim() } }
      : {}),
    ...(categoryId?.trim() ? { categoryId: categoryId.trim() } : {}),
    ...priceWhere((priceRange as PriceRange) ?? ""),
  };

  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        price: true,
        carouselImages: true,
        stock: true,
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
    })),
    totalCount,
    pageSize: PAGE_SIZE,
  };
}
