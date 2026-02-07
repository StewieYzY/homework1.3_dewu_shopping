import { getAdminSession } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { getAdminProducts } from "../../actions/products";
import Link from "next/link";
import { AdminProductsList } from "../../components/admin-products-list";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const PAGE_SIZE = 10;

type Props = {
  searchParams: Promise<{ page?: string; q?: string }>;
};

export default async function AdminProductsPage({ searchParams }: Props) {
  const session = await getAdminSession();
  if (!session) redirect("/dashboard");

  const { page: pageStr, q } = await searchParams;
  const page = Math.max(1, parseInt(String(pageStr || "1"), 10) || 1);

  const data = await getAdminProducts({ page, q });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-[#000000d9]">商品管理</h1>
        <Link
          href="/dashboard/products/new"
          className="inline-flex h-9 items-center justify-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          添加商品
        </Link>
      </div>
      <AdminProductsList
        initialData={data}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
