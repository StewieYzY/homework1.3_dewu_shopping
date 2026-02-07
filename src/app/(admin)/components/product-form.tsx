"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct, uploadProductImage } from "../actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X } from "lucide-react";

type Category = { id: string; name: string };

const MAX_CAROUSEL = 5;
const MAX_DESC = 5;

type Props = {
  categories: Category[];
  product?: {
    id: string;
    name: string;
    price: number;
    categoryId: string;
    stock: number;
    carouselImages: string;
    descriptionImages: string | null;
  } | null;
};

export function ProductForm({ categories, product }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [stock, setStock] = useState(product?.stock?.toString() ?? "");
  const [carouselPaths, setCarouselPaths] = useState<string[]>(
    product?.carouselImages ? product.carouselImages.split(",").filter(Boolean) : []
  );
  const [descriptionPaths, setDescriptionPaths] = useState<string[]>(
    product?.descriptionImages ? product.descriptionImages.split(",").filter(Boolean) : []
  );

  const carouselInputRef = useRef<HTMLInputElement>(null);
  const descInputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(
    type: "carousel" | "description",
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const list = type === "carousel" ? carouselPaths : descriptionPaths;
    const max = type === "carousel" ? MAX_CAROUSEL : MAX_DESC;
    if (list.length >= max) return;

    setUploading(type);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const result = await uploadProductImage(fd);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.path) {
        if (type === "carousel") {
          setCarouselPaths((prev) => [...prev, result.path!].slice(0, max));
        } else {
          setDescriptionPaths((prev) => [...prev, result.path!].slice(0, max));
        }
      }
    } finally {
      setUploading(null);
      e.target.value = "";
    }
  }

  function removePath(type: "carousel" | "description", index: number) {
    if (type === "carousel") {
      setCarouselPaths((prev) => prev.filter((_, i) => i !== index));
    } else {
      setDescriptionPaths((prev) => prev.filter((_, i) => i !== index));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const formData = new FormData(e.currentTarget);
      formData.set("carouselImages", carouselPaths.join(","));
      formData.set("descriptionImages", descriptionPaths.join(","));

      if (product) {
        const result = await updateProduct(product.id, formData);
        if (result?.error) {
          setError(result.error);
          return;
        }
        router.push("/dashboard/products");
        router.refresh();
      } else {
        const result = await createProduct(formData);
        if (result?.error) {
          setError(result.error);
          return;
        }
        router.push("/dashboard/products");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">商品名称（必填）</Label>
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="请输入商品名称"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="price">价格（必填）</Label>
        <Input
          id="price"
          name="price"
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="0.00"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="categoryId">商品分类（必填）</Label>
        <select
          id="categoryId"
          name="categoryId"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
        >
          <option value="">请选择分类</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="stock">库存（必填，非负整数）</Label>
        <Input
          id="stock"
          name="stock"
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="0"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>商品轮播图（最多 {MAX_CAROUSEL} 张，至少 1 张）</Label>
        <div className="flex flex-wrap gap-2">
          {carouselPaths.map((path, i) => (
            <div key={path} className="relative group">
              <img
                src={path}
                alt=""
                className="h-20 w-20 object-cover rounded border border-[#f0f0f0]"
              />
              <button
                type="button"
                onClick={() => removePath("carousel", i)}
                className="absolute -top-1 -right-1 rounded-full bg-destructive text-white p-0.5 opacity-80 group-hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          {carouselPaths.length < MAX_CAROUSEL && (
            <label className="h-20 w-20 flex items-center justify-center rounded border border-dashed border-[#d9d9d9] cursor-pointer hover:border-[#1890ff] text-[#00000073]">
              <input
                ref={carouselInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload("carousel", e)}
                disabled={!!uploading}
              />
              {uploading === "carousel" ? "上传中…" : <Upload className="w-6 h-6" />}
            </label>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label>商品描述图（最多 {MAX_DESC} 张，选填）</Label>
        <div className="flex flex-wrap gap-2">
          {descriptionPaths.map((path, i) => (
            <div key={path} className="relative group">
              <img
                src={path}
                alt=""
                className="h-20 w-20 object-cover rounded border border-[#f0f0f0]"
              />
              <button
                type="button"
                onClick={() => removePath("description", i)}
                className="absolute -top-1 -right-1 rounded-full bg-destructive text-white p-0.5 opacity-80 group-hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          {descriptionPaths.length < MAX_DESC && (
            <label className="h-20 w-20 flex items-center justify-center rounded border border-dashed border-[#d9d9d9] cursor-pointer hover:border-[#1890ff] text-[#00000073]">
              <input
                ref={descInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload("description", e)}
                disabled={!!uploading}
              />
              {uploading === "description" ? "上传中…" : <Upload className="w-6 h-6" />}
            </label>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending || carouselPaths.length === 0}>
          {pending ? "保存中…" : product ? "保存" : "添加"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          返回
        </Button>
      </div>
    </form>
  );
}
