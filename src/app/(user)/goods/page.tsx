import { getGoodsPage } from "../actions/goods";
import { prisma } from "@/lib/prisma";
import { GoodsList } from "../components/goods-list";

export default async function GoodsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const q = typeof params.q === "string" ? params.q : undefined;
  const categoryId = typeof params.categoryId === "string" ? params.categoryId : undefined;
  const priceRange = typeof params.priceRange === "string" ? params.priceRange : undefined;

  const [categories, data] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    getGoodsPage({ page: 1, q, categoryId, priceRange }),
  ]);

  return (
    <GoodsList
      initialProducts={data.products}
      categories={categories}
      totalCount={data.totalCount}
      pageSize={data.pageSize}
    />
  );
}
