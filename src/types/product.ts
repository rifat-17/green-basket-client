export interface ProductStoreInfo {
  name: string;
  location: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  description?: string;
  unit: string;
  price: number;
  discountedPrice?: number;
  discountPercentage?: number;
  isAvailable: boolean;
  image: string;
  imageAlt: string;
  store?: ProductStoreInfo;
}

export function getDiscountedPrice(
  price: number,
  discountPercentage?: number,
  discountedPrice?: number
): number {
  if (
    typeof discountedPrice === "number" &&
    discountedPrice > 0 &&
    discountedPrice < price
  ) {
    return discountedPrice;
  }

  if (!discountPercentage || discountPercentage <= 0) {
    return price;
  }
  const discounted = price * (1 - discountPercentage / 100);
  return Math.round(discounted * 100) / 100;
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
