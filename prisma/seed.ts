import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const catMen = await prisma.category.upsert({
    where: { name: "男装" },
    update: {},
    create: { name: "男装" },
  });
  const catShoes = await prisma.category.upsert({
    where: { name: "鞋类" },
    update: {},
    create: { name: "鞋类" },
  });
  await prisma.category.upsert({
    where: { name: "女装" },
    update: {},
    create: { name: "女装" },
  });
  const catDigital = await prisma.category.upsert({
    where: { name: "数码" },
    update: {},
    create: { name: "数码" },
  });

  const placeholderImg = "https://placehold.co/400x400?text=Product";

  const products = [
    {
      name: "男士休闲运动夹克 秋冬款",
      price: 299,
      categoryId: catMen.id,
      stock: 50,
      carouselImages: [placeholderImg, placeholderImg, placeholderImg].join(","),
      descriptionImages: placeholderImg,
    },
    {
      name: "New Era 赛车系列红牛 F1 鸭舌帽 海军蓝",
      price: 679,
      categoryId: catMen.id,
      stock: 30,
      carouselImages: [placeholderImg, placeholderImg].join(","),
      descriptionImages: placeholderImg,
    },
    {
      name: "凯夫拉纹理磁吸手机壳 多机型",
      price: 35,
      categoryId: catDigital.id,
      stock: 200,
      carouselImages: placeholderImg,
      descriptionImages: placeholderImg,
    },
    {
      name: "乐高机械组 42206 赛车积木",
      price: 1299,
      categoryId: catDigital.id,
      stock: 20,
      carouselImages: [placeholderImg, placeholderImg, placeholderImg].join(","),
      descriptionImages: placeholderImg,
    },
    {
      name: "女士秋冬百搭短靴 平底",
      price: 189,
      categoryId: catShoes.id,
      stock: 80,
      carouselImages: [placeholderImg, placeholderImg].join(","),
      descriptionImages: placeholderImg,
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.product.create({ data: p });
    }
  }

  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.admin.upsert({
    where: { username: "admin" },
    update: { password: hashedPassword },
    create: {
      username: "admin",
      password: hashedPassword,
    },
  });

  console.log("Seed completed: categories, 5 products, admin.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
