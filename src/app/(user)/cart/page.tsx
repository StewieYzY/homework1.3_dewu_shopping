import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { CartView } from "../components/cart-view";
import { prisma } from "@/lib/prisma";

export default async function CartPage() {
  const session = await getSession();
  if (!session) redirect("/goods");

  const items = await prisma.cartItem.findMany({
    where: { userId: session.id },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen pb-24">
      <CartView
        items={items.map((i) => ({
          id: i.id,
          productId: i.product.id,
          name: i.product.name,
          price: Number(i.product.price),
          image: i.product.carouselImages.split(",")[0]?.trim() ?? "",
          quantity: i.quantity,
          stock: i.product.stock,
        }))}
      />
    </div>
  );
}
