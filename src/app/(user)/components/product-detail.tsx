"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { addToCart } from "../actions/cart";
import { ChevronLeft } from "lucide-react";

export function ProductDetail({
  id,
  name,
  price,
  stock,
  carouselImages,
  descriptionImages,
}: {
  id: string;
  name: string;
  price: number;
  stock: number;
  carouselImages: string[];
  descriptionImages: string[];
}) {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");

  const outOfStock = stock < 1;

  const addToCartClick = async () => {
    if (outOfStock) return;
    setAdding(true);
    const res = await addToCart(id, 1);
    setAdding(false);
    if (res?.error) {
      setToast(res.error);
    } else {
      setToast("已加入购物车");
    }
    setTimeout(() => setToast(""), 2000);
  };

  const buyNow = () => {
    if (outOfStock) return;
    router.push(`/checkout?productId=${id}&quantity=1`);
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-10 flex items-center bg-white/95 backdrop-blur border-b border-neutral-100 px-3 py-3">
        <Link href="/goods" className="p-2 -ml-2 rounded-full hover:bg-neutral-100">
          <ChevronLeft className="h-5 w-5 text-neutral-700" />
        </Link>
      </header>

      <div className="w-full bg-neutral-50" style={{ aspectRatio: "1", maxHeight: "45vh" }}>
        <div className="relative h-full w-full overflow-hidden">
          <img
            src={carouselImages[currentImageIndex] ?? carouselImages[0]}
            alt={name}
            className="h-full w-full object-cover"
          />
          {carouselImages.length > 1 && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
              {carouselImages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentImageIndex(i)}
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    i === currentImageIndex ? "bg-[#FF1801] w-4" : "bg-white/70"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-4 border-b border-neutral-100">
        <p className="text-2xl font-bold text-[#FF1801]">¥{price}</p>
        <p className="mt-2 text-base font-medium text-neutral-900 line-clamp-2">{name}</p>
      </div>

      {descriptionImages.length > 0 && (
        <div className="px-4 py-4 border-b border-neutral-100">
          <h3 className="text-sm font-medium text-neutral-500 mb-3">商品信息</h3>
          <div className="space-y-2">
            {descriptionImages.map((src, i) => (
              <img
                key={i}
                src={src}
                alt=""
                className="w-full rounded-lg object-contain bg-neutral-50"
              />
            ))}
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-30 flex gap-3 border-t border-neutral-200 bg-white p-3 safe-area-pb">
        <Button
          variant="outline"
          className="flex-1 h-12 rounded-xl border-neutral-300 text-neutral-700 hover:bg-neutral-50"
          disabled={outOfStock || adding}
          onClick={addToCartClick}
        >
          {outOfStock ? "库存不足" : adding ? "添加中…" : "加入购物车"}
        </Button>
        <Button
          className="flex-1 h-12 rounded-xl bg-[#22D3EE] text-white hover:bg-[#22D3EE]/90"
          disabled={outOfStock}
          onClick={buyNow}
        >
          {outOfStock ? "库存不足" : "立即购买"}
        </Button>
      </div>

      {toast && (
        <div className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-neutral-800 px-5 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
