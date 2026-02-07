"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAdminProducts, deleteProduct } from "../actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Pencil, Trash2 } from "lucide-react";

type ProductRow = {
  id: string;
  name: string;
  price: number;
  stock: number;
  createdAt: Date;
  category: { id: string; name: string };
};

type InitialData = {
  products: ProductRow[];
  totalCount: number;
  pageSize: number;
  page: number;
};

export function AdminProductsList({
  initialData,
  pageSize,
}: {
  initialData: InitialData;
  pageSize: number;
}) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [q, setQ] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setQ(searchInput.trim());
    setLoading(true);
    try {
      const next = await getAdminProducts({ page: 1, q: searchInput.trim() });
      setData(next);
      router.replace(`/dashboard/products?page=1${searchInput.trim() ? `&q=${encodeURIComponent(searchInput.trim())}` : ""}`);
    } finally {
      setLoading(false);
    }
  }

  async function loadPage(page: number) {
    setLoading(true);
    try {
      const next = await getAdminProducts({ page, q });
      setData(next);
      router.replace(`/dashboard/products?page=${page}${q ? `&q=${encodeURIComponent(q)}` : ""}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`确定要删除商品「${name}」吗？`)) return;
    setDeletingId(id);
    try {
      const result = await deleteProduct(id);
      if (result?.error) {
        alert(result.error);
        return;
      }
      const next = await getAdminProducts({ page: data.page, q });
      setData(next);
    } finally {
      setDeletingId(null);
    }
  }

  const totalPages = Math.ceil(data.totalCount / pageSize) || 1;

  return (
    <div className="mt-4 space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          placeholder="按商品名称搜索"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="max-w-xs"
        />
        <Button type="submit" variant="secondary" disabled={loading} className="gap-1">
          <Search className="w-4 h-4" />
          搜索
        </Button>
      </form>

      <div className="rounded-md border border-[#f0f0f0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#fafafa]">
            <tr>
              <th className="text-left p-3 font-medium text-[#000000d9]">ID</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">商品名称</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">分类</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">价格</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">库存</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">创建时间</th>
              <th className="text-right p-3 font-medium text-[#000000d9]">操作</th>
            </tr>
          </thead>
          <tbody>
            {data.products.map((p) => (
              <tr key={p.id} className="border-t border-[#f0f0f0]">
                <td className="p-3 text-[#00000073]">{p.id.slice(0, 8)}…</td>
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.category.name}</td>
                <td className="p-3">¥{p.price.toFixed(2)}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3 text-[#00000073]">
                  {new Date(p.createdAt).toLocaleString("zh-CN")}
                </td>
                <td className="p-3 text-right">
                  <Link
                    href={`/dashboard/products/${p.id}/edit`}
                    className="inline-flex h-8 items-center gap-1 rounded-md px-3 text-xs hover:bg-accent hover:text-accent-foreground"
                  >
                    <Pencil className="w-4 h-4" />
                    编辑
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    disabled={deletingId === p.id}
                    onClick={() => handleDelete(p.id, p.name)}
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.totalCount === 0 && (
        <p className="text-center text-[#00000073] py-8">暂无商品</p>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-[#00000073]">
            共 {data.totalCount} 条，第 {data.page} / {totalPages} 页
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.page <= 1 || loading}
              onClick={() => loadPage(data.page - 1)}
            >
              上一页
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.page >= totalPages || loading}
              onClick={() => loadPage(data.page + 1)}
            >
              下一页
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
