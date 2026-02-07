import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetail } from "../../components/product-detail";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!product || product.stock < 1) notFound();

  const carouselImages = product.carouselImages.split(",").map((s) => s.trim()).filter(Boolean);
  const descriptionImages = product.descriptionImages
    ? product.descriptionImages.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <ProductDetail
      id={product.id}
      name={product.name}
      price={Number(product.price)}
      stock={product.stock}
      carouselImages={carouselImages.length ? carouselImages : ["https://placehold.co/400?text=商品"]}
      descriptionImages={descriptionImages}
    />
  );
}
