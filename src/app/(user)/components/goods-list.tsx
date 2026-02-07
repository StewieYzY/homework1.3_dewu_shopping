"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { getGoodsPage } from "../actions/goods";

const SEARCH_HISTORY_KEY = "goods_search_history";
const MAX_HISTORY = 5;

type Product = {
  id: string;
  name: string;
  price: number;
  carouselImages: string;
  stock: number;
};

type Category = { id: string; name: string };

const PRICE_OPTIONS = [
  { value: "", label: "全部" },
  { value: "0-50", label: "0-50元" },
  { value: "50-100", label: "50-100元" },
  { value: "100+", label: "100元以上" },
];

function getFirstImage(carouselImages: string) {
  const first = carouselImages.split(",")[0]?.trim();
  return first || "https://placehold.co/400x400?text=商品";
}

export function GoodsList({
  initialProducts,
  categories,
  totalCount,
  pageSize,
}: {
  initialProducts: Product[];
  categories: Category[];
  totalCount: number;
  pageSize: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get("q") ?? "");
  const [history, setHistory] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [hasMore, setHasMore] = useState(initialProducts.length >= pageSize && initialProducts.length < totalCount);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  useEffect(() => {
    setProducts(initialProducts);
    setHasMore(initialProducts.length >= pageSize && initialProducts.length < totalCount);
    setPage(Number(searchParams.get("page")) || 1);
  }, [searchParams.toString(), initialProducts, pageSize, totalCount]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw).slice(0, MAX_HISTORY));
    } catch {
      setHistory([]);
    }
  }, []);

  const addToHistory = useCallback((q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setHistory((prev) => {
      const next = [trimmed, ...prev.filter((x) => x !== trimmed)].slice(0, MAX_HISTORY);
      try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch {}
  }, []);

  const categoryId = searchParams.get("categoryId") ?? "";
  const priceRange = searchParams.get("priceRange") ?? "";

  const updateParams = useCallback(
    (updates: Record<string, string | number>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === "" || v === undefined) params.delete(k);
        else params.set(k, String(v));
      });
      params.delete("page");
      router.push(`/goods?${params.toString()}`);
    },
    [router, searchParams]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    addToHistory(keyword);
    updateParams({ q: keyword.trim() });
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const data = await getGoodsPage({
        page: nextPage,
        q: keyword || undefined,
        categoryId: categoryId || undefined,
        priceRange: priceRange || undefined,
      });
      setProducts((prev) => {
        const next = [...prev, ...data.products];
        setHasMore(next.length < data.totalCount);
        return next;
      });
      setPage(nextPage);
    } catch {
      setHasMore(false);
    }
    setLoadingMore(false);
  };

  const isEmpty = products.length === 0;
  const emptyMessage = keyword || categoryId || priceRange
    ? "抱歉，暂未找到相关内容"
    : "抱歉，未找到相关商品";

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <div className="sticky top-0 z-10 bg-white shadow-sm">
        <form onSubmit={handleSearch} className="flex items-center gap-2 px-3 py-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              type="search"
              placeholder="搜索商品"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="h-10 rounded-full border-neutral-200 bg-neutral-50 pl-10 pr-4 text-sm focus-visible:ring-2 focus-visible:ring-[#FF1801]/20"
            />
          </div>
          <Button type="submit" variant="ghost" size="sm" className="shrink-0 text-[#FF1801]">
            搜索
          </Button>
        </form>

        {history.length > 0 && (
          <div className="border-t border-neutral-100 px-3 py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-800">历史记录</span>
              <button
                type="button"
                onClick={clearHistory}
                className="p-1 text-neutral-400 hover:text-neutral-600"
                aria-label="清空历史"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {history.map((h) => (
                <button
                  key={h}
                  type="button"
                  className="rounded-full bg-neutral-100 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-200"
                  onClick={() => { setKeyword(h); addToHistory(h); updateParams({ q: h }); }}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-neutral-100">
          <div className="flex gap-2 overflow-x-auto px-3 py-2.5 ">
            <button
              type="button"
              onClick={() => updateParams({ categoryId: "", priceRange: "" })}
              className={cn(
                "shrink-0 rounded-full px-4 py-2.5 text-sm font-medium min-w-[4rem]",
                !categoryId && !priceRange
                  ? "bg-[#FF1801] text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              )}
            >
              推荐
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => updateParams({ categoryId: c.id })}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2.5 text-sm font-medium min-w-[4rem]",
                  categoryId === c.id ? "bg-[#FF1801] text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto px-3 pb-2.5  border-t border-neutral-50 pt-2">
            <span className="shrink-0 flex items-center pr-1 text-xs text-neutral-500">价格</span>
            {PRICE_OPTIONS.map((o) => (
              <button
                key={o.value || "all"}
                type="button"
                onClick={() => updateParams({ priceRange: o.value })}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2.5 text-sm font-medium min-w-[4.5rem]",
                  priceRange === o.value ? "bg-[#FF1801] text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
          <p className="text-sm">{emptyMessage}</p>
        </div>
      ) : (
        <>
          <div className={cn("grid gap-3 p-3", "grid-cols-2 sm:grid-cols-3")}>
            {products.map((p) => (
              <Link key={p.id} href={`/goods/${p.id}`} className="group">
                <div className="overflow-hidden rounded-xl bg-white shadow-sm transition-shadow group-hover:shadow-md">
                  <div className="aspect-square w-full bg-neutral-100">
                    <img
                      src={getFirstImage(p.carouselImages)}
                      alt={p.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-2 text-sm font-medium text-neutral-900">{p.name}</p>
                    <p className="mt-2 text-base font-semibold text-[#FF1801]">¥{p.price}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center py-8">
              <Button
                variant="outline"
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-full border-neutral-200 px-6"
              >
                {loadingMore ? "加载中…" : "加载更多"}
              </Button>
            </div>
          )}
          {!hasMore && products.length > 0 && (
            <p className="py-8 text-center text-sm text-neutral-400">到底啦～</p>
          )}
        </>
      )}
    </div>
  );
}
