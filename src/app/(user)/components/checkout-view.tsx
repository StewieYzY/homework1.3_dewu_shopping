"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, MapPin, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitOrder } from "../actions/checkout";

type Line = { productId: string; name: string; price: number; quantity: number; image: string };

export function CheckoutView({
  lines,
  total,
  fromCart,
  cartIds,
}: {
  lines: Line[];
  total: number;
  fromCart: boolean;
  cartIds: string[];
}) {
  const router = useRouter();
  const [paying, setPaying] = useState(false);

  const handlePay = async () => {
    setPaying(true);
    await new Promise((r) => setTimeout(r, 2000));
    const res = await submitOrder({
      lines,
      fromCart,
      cartIds,
    });
    setPaying(false);
    if (res?.error) {
      alert(res.error);
      return;
    }
    router.push("/checkout/success");
  };

  return (
    <div className="min-h-screen bg-neutral-50 pb-28">
      <header className="sticky top-0 z-10 flex items-center bg-white border-b border-neutral-100 px-3 py-3">
        <Link href="/goods" className="p-2 -ml-2 rounded-full hover:bg-neutral-100">
          <ChevronLeft className="h-5 w-5 text-neutral-700" />
        </Link>
        <span className="flex-1 text-center font-medium text-neutral-900">确认订单</span>
      </header>

      <div className="mx-3 mt-3 rounded-xl bg-white p-4 shadow-sm border border-neutral-100">
        <h3 className="text-sm font-medium text-neutral-500 mb-3">地址选择</h3>
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 shrink-0 text-neutral-400 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-neutral-900">请填写收货地址</p>
            <p className="mt-1 text-xs text-neutral-500">（本期为演示，支付即成功）</p>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-neutral-400" />
        </div>
      </div>

      <div className="mx-3 mt-3 rounded-xl bg-white p-4 shadow-sm border border-neutral-100">
        <h3 className="text-sm font-medium text-neutral-500 mb-3">商品清单</h3>
        <ul className="space-y-4">
          {lines.map((line, i) => (
            <li key={i} className="flex gap-3">
              <div className="h-20 w-20 shrink-0 rounded-lg bg-neutral-100 overflow-hidden">
                <img
                  src={line.image || "https://placehold.co/80?text=商品"}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 line-clamp-2">{line.name}</p>
                <p className="mt-1 text-sm text-[#FF1801] font-medium">
                  ¥{line.price} × {line.quantity} = ¥{(line.price * line.quantity).toFixed(2)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-3 mt-3 rounded-xl bg-white p-4 shadow-sm border border-neutral-100">
        <div className="flex items-center justify-between py-2 text-sm">
          <span className="text-neutral-500">配送</span>
          <span className="text-neutral-900">快递包邮 <ChevronRight className="inline h-4 w-4 text-neutral-400" /></span>
        </div>
        <div className="flex items-center justify-between py-2 text-sm border-t border-neutral-100">
          <span className="text-neutral-500">备注</span>
          <span className="text-neutral-400">无备注 <ChevronRight className="inline h-4 w-4 text-neutral-400" /></span>
        </div>
      </div>

      <div className="mx-3 mt-3 rounded-xl bg-white p-4 shadow-sm border border-neutral-100">
        <h3 className="text-sm font-medium text-neutral-500 mb-3">价格明细</h3>
        <div className="flex justify-between text-sm py-1">
          <span className="text-neutral-500">商品总价 共{lines.length}件</span>
          <span className="text-neutral-900">¥{total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm py-1">
          <span className="text-neutral-500">运费</span>
          <span className="text-neutral-900">免运费</span>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-neutral-200 bg-white px-4 py-4 safe-area-pb">
        <div className="flex items-center justify-between gap-4">
          <span className="text-lg font-semibold text-neutral-900">合计 ¥{total.toFixed(2)}</span>
          <Button
            className="flex-1 max-w-[200px] h-12 rounded-xl bg-[#F97316] text-white hover:bg-[#F97316]/90 disabled:opacity-50"
            disabled={paying}
            onClick={handlePay}
          >
            {paying ? "支付中…" : `立即支付¥${total.toFixed(2)}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
