import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { CheckoutView } from "../components/checkout-view";
import { prisma } from "@/lib/prisma";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/goods");

  const params = await searchParams;
  const cartIdsParam = params.cartIds;
  const productIdParam = params.productId;
  const quantityParam = params.quantity;

  type Line = { productId: string; name: string; price: number; quantity: number; image: string };

  let lines: Line[] = [];

  if (typeof cartIdsParam === "string" && cartIdsParam) {
    const ids = cartIdsParam.split(",").filter(Boolean);
    const items = await prisma.cartItem.findMany({
      where: { id: { in: ids }, userId: session.id },
      include: { product: true },
    });
    lines = items.map((i) => ({
      productId: i.product.id,
      name: i.product.name,
      price: Number(i.product.price),
      quantity: i.quantity,
      image: i.product.carouselImages.split(",")[0]?.trim() ?? "",
    }));
  } else if (typeof productIdParam === "string" && productIdParam) {
    const product = await prisma.product.findUnique({
      where: { id: productIdParam },
    });
    if (product && product.stock > 0) {
      const qty = Math.min(Math.max(1, Number(quantityParam) || 1), product.stock);
      lines = [
        {
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          quantity: qty,
          image: product.carouselImages.split(",")[0]?.trim() ?? "",
        },
      ];
    }
  }

  if (lines.length === 0) redirect("/goods");

  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  return (
    <CheckoutView
      lines={lines}
      total={total}
      fromCart={Boolean(cartIdsParam)}
      cartIds={typeof cartIdsParam === "string" ? cartIdsParam.split(",").filter(Boolean) : []}
    />
  );
}
