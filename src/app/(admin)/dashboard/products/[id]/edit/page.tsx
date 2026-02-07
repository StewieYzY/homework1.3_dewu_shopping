import { getAdminSession } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { getCategoriesForSelect, getProductById } from "../../../../actions/products";
import { ProductForm } from "../../../../components/product-form";
import Link from "next/link";

type Props = { params: Promise<{ id: string }> };

export default async function AdminProductEditPage({ params }: Props) {
  const session = await getAdminSession();
  if (!session) redirect("/dashboard");

  const { id } = await params;
  const [categories, product] = await Promise.all([
    getCategoriesForSelect(),
    getProductById(id),
  ]);

  if (!product) {
    return (
      <div>
        <p className="text-destructive">商品不存在</p>
        <Link href="/dashboard/products" className="text-sm text-[#1890ff] hover:underline mt-2 inline-block">
          返回商品列表
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <Link href="/dashboard/products" className="text-sm text-[#1890ff] hover:underline">
          ← 返回商品列表
        </Link>
      </div>
      <h1 className="text-lg font-semibold text-[#000000d9]">编辑商品</h1>
      <div className="mt-6">
        <ProductForm categories={categories} product={product} />
      </div>
    </div>
  );
}
