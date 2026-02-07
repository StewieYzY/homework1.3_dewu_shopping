import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CheckoutSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-6">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500 text-4xl text-white shadow-lg">
        ✓
      </div>
      <h2 className="text-xl font-semibold text-neutral-900">支付成功</h2>
      <p className="mt-2 text-sm text-neutral-500">您的订单已支付成功</p>
      <Link href="/goods" className="mt-8 w-full max-w-xs">
        <Button className="w-full rounded-xl bg-[#FF1801] py-6 text-base text-white hover:bg-[#FF1801]/90">
          返回商品页
        </Button>
      </Link>
    </div>
  );
}
