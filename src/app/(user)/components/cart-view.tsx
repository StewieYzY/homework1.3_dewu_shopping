"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, Search } from "lucide-react";
import { updateCartQuantity, removeCartItem } from "../actions/cart";

type CartItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
};

export function CartView({ items: initialItems }: { items: CartItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [selected, setSelected] = useState<Set<string>>(new Set(initialItems.map((i) => i.id)));
  const [pending, setPending] = useState<string | null>(null);

  const allSelected = items.length > 0 && selected.size === items.length;
  const selectedItems = items.filter((i) => selected.has(i.id));
  const total = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(items.map((i) => i.id)));
  };

  const changeQty = async (itemId: string, delta: number) => {
    const item = items.find((i) => i.id === itemId);
    if (!item || pending) return;
    const next = item.quantity + delta;
    if (next < 1 || next > item.stock) return;
    setPending(itemId);
    await updateCartQuantity(itemId, next);
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity: next } : i))
    );
    setPending(null);
  };

  const remove = async (itemId: string) => {
    if (pending || !confirm("确定删除该商品？")) return;
    setPending(itemId);
    await removeCartItem(itemId);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(itemId);
      return next;
    });
    setPending(null);
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-neutral-500">
        <p className="mb-6 text-sm">购物车是空的</p>
        <Link href="/goods">
          <Button className="rounded-full bg-[#FF1801] px-6 text-white hover:bg-[#FF1801]/90">去逛逛</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white px-4 py-3 border-b border-neutral-100">
        <h1 className="text-lg font-semibold text-neutral-900">购物车 ({items.length})</h1>
        <div className="mt-2 flex border-b-2 border-[#FF1801] w-10" />
      </div>

      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-neutral-100">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            className="h-4 w-4 rounded border-neutral-300 text-[#FF1801] focus:ring-[#FF1801]"
          />
          <span className="text-sm text-neutral-700">全选</span>
        </label>
        <button type="button" className="p-2 text-neutral-400 hover:text-neutral-600" aria-label="搜索">
          <Search className="h-5 w-5" />
        </button>
      </div>

      <ul className="divide-y divide-neutral-100 bg-white">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 px-4 py-4">
            <label className="flex shrink-0 items-start pt-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.has(item.id)}
                onChange={() => toggleOne(item.id)}
                className="h-4 w-4 rounded border-neutral-300 text-[#FF1801] focus:ring-[#FF1801]"
              />
            </label>
            <div className="flex-1 min-w-0 flex gap-3">
              <div className="h-24 w-24 shrink-0 rounded-xl bg-neutral-100 overflow-hidden">
                <img
                  src={item.image || "https://placehold.co/100?text=商品"}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 line-clamp-2">{item.name}</p>
                <p className="mt-2 text-base font-semibold text-[#FF1801]">¥{item.price}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-neutral-200 rounded-lg">
                    <button
                      type="button"
                      disabled={item.quantity <= 1 || pending === item.id}
                      onClick={() => changeQty(item.id, -1)}
                      className="p-2 disabled:opacity-50 text-neutral-500 hover:text-neutral-700"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-3 text-sm w-8 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock || pending === item.id}
                      onClick={() => changeQty(item.id, 1)}
                      className="p-2 disabled:opacity-50 text-neutral-500 hover:text-neutral-700"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    disabled={pending === item.id}
                    className="p-2 text-neutral-400 hover:text-red-500"
                    aria-label="删除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="fixed bottom-14 left-0 right-0 z-30 flex items-center justify-between border-t border-neutral-200 bg-white px-4 py-3 safe-area-pb">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            className="h-4 w-4 rounded border-neutral-300 text-[#FF1801] focus:ring-[#FF1801]"
          />
          <span className="text-sm text-neutral-700">全选</span>
        </label>
        <div className="flex items-center gap-4">
          <span className="text-sm text-neutral-500">已选{selectedItems.length}件</span>
          <span className="text-lg font-semibold text-[#FF1801]">¥{total.toFixed(2)}</span>
          <Link
            href={
              selectedItems.length > 0
                ? `/checkout?cartIds=${selectedItems.map((i) => i.id).join(",")}`
                : "#"
            }
          >
            <Button
              size="sm"
              className="rounded-xl bg-[#FF1801] px-6 text-white hover:bg-[#FF1801]/90 disabled:opacity-50"
              disabled={selectedItems.length === 0}
            >
              去结算
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}
