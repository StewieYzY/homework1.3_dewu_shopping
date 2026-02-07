"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const ADMIN_PAGE_SIZE = 10;

export async function getAdminProducts(params: {
  page: number;
  q?: string;
}) {
  const page = Math.max(1, params.page);
  const skip = (page - 1) * ADMIN_PAGE_SIZE;
  const q = params.q?.trim();

  const where = q ? { name: { contains: q } } : {};

  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: ADMIN_PAGE_SIZE,
      include: { category: { select: { id: true, name: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
    })),
    totalCount,
    pageSize: ADMIN_PAGE_SIZE,
    page,
  };
}

export async function getCategoriesForSelect() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
  if (!product) return null;
  return {
    ...product,
    price: Number(product.price),
  };
}

export type CreateProductResult = { error?: string };

export async function createProduct(formData: FormData): Promise<CreateProductResult> {
  const name = (formData.get("name") as string)?.trim();
  const priceStr = (formData.get("price") as string)?.trim();
  const categoryId = (formData.get("categoryId") as string)?.trim();
  const stockStr = (formData.get("stock") as string)?.trim();
  const carouselPaths = (formData.get("carouselImages") as string)?.trim();
  const descriptionPaths = (formData.get("descriptionImages") as string)?.trim();

  if (!name) return { error: "商品名称不能为空" };
  const price = parseFloat(priceStr);
  if (Number.isNaN(price) || price < 0) return { error: "请填写有效价格" };
  if (!categoryId) return { error: "请选择商品分类" };
  const stock = parseInt(stockStr, 10);
  if (Number.isNaN(stock) || stock < 0) return { error: "库存必须为非负整数" };
  if (!carouselPaths) return { error: "请至少上传一张轮播图" };

  await prisma.product.create({
    data: {
      name,
      price,
      categoryId,
      stock,
      carouselImages: carouselPaths,
      descriptionImages: descriptionPaths || undefined,
    },
  });

  revalidatePath("/dashboard/products");
  revalidatePath("/goods");
  return {};
}

export type UpdateProductResult = { error?: string };

export async function updateProduct(
  id: string,
  formData: FormData
): Promise<UpdateProductResult> {
  const name = (formData.get("name") as string)?.trim();
  const priceStr = (formData.get("price") as string)?.trim();
  const categoryId = (formData.get("categoryId") as string)?.trim();
  const stockStr = (formData.get("stock") as string)?.trim();
  const carouselPaths = (formData.get("carouselImages") as string)?.trim();
  const descriptionPaths = (formData.get("descriptionImages") as string)?.trim();

  if (!name) return { error: "商品名称不能为空" };
  const price = parseFloat(priceStr);
  if (Number.isNaN(price) || price < 0) return { error: "请填写有效价格" };
  if (!categoryId) return { error: "请选择商品分类" };
  const stock = parseInt(stockStr, 10);
  if (Number.isNaN(stock) || stock < 0) return { error: "库存必须为非负整数" };
  if (!carouselPaths) return { error: "请至少上传一张轮播图" };

  await prisma.product.update({
    where: { id },
    data: {
      name,
      price,
      categoryId,
      stock,
      carouselImages: carouselPaths,
      descriptionImages: descriptionPaths || undefined,
    },
  });

  revalidatePath("/dashboard/products");
  revalidatePath(`/dashboard/products/${id}`);
  revalidatePath("/goods");
  revalidatePath("/goods/[id]");
  return {};
}

/** 检查该商品是否存在于已支付/已完成的订单中 */
async function productInPaidOrder(productId: string): Promise<boolean> {
  const count = await prisma.orderItem.count({
    where: {
      productId,
      order: { status: { in: ["paid", "completed"] } },
    },
  });
  return count > 0;
}

export type DeleteProductResult = { error?: string };

export async function deleteProduct(id: string): Promise<DeleteProductResult> {
  const inPaid = await productInPaidOrder(id);
  if (inPaid) {
    return { error: "该商品已存在于已支付或已完成的订单中，不允许删除" };
  }
  await prisma.product.delete({ where: { id } });
  revalidatePath("/dashboard/products");
  revalidatePath("/goods");
  return {};
}

/** 上传单张图片到 public/uploads，返回可访问路径如 /uploads/xxx.jpg */
export async function uploadProductImage(formData: FormData): Promise<{ path?: string; error?: string }> {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    return { error: "请选择文件" };
  }
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = path.extname(file.name) || ".jpg";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, safeName);
  await writeFile(filePath, buffer);
  return { path: `/uploads/${safeName}` };
}
