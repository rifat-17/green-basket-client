import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ProductDetails } from "@/components/shop/product-details";
import { auth } from "@/lib/auth";
import { fetchShopProductById } from "@/services/shop-products";

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchShopProductById(id);

  if (!product) {
    return {
      title: "Product Not Found — GreenBasket",
    };
  }

  return {
    title: `${product.name} — GreenBasket`,
    description:
      product.description ??
      `Order ${product.name} (${product.unit}) fresh on GreenBasket.`,
  };
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    const returnUrl = `/shop/${id}`;
    redirect(`/login?callbackUrl=${encodeURIComponent(returnUrl)}`);
  }

  const product = await fetchShopProductById(id);

  if (!product) {
    notFound();
  }

  return <ProductDetails product={product} />;
}
