import { getAdminSession } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { getCategoriesForSelect } from "../../../actions/products";
import { ProductForm } from "../../../components/product-form";
import Link from "next/link";

export default async function AdminProductNewPage() {
  const session = await getAdminSession();
  if (!session) redirect("/dashboard");

  const categories = await getCategoriesForSelect();

  return (
    <div>
      <div className="mb-4">
        <Link href="/dashboard/products" className="text-sm text-[#1890ff] hover:underline">
          ← 返回商品列表
        </Link>
      </div>
      <h1 className="text-lg font-semibold text-[#000000d9]">添加商品</h1>
      <div className="mt-6">
        <ProductForm categories={categories} />
      </div>
    </div>
  );
}
