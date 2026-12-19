export interface CartItem {
  productId: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  discountedPrice?: number;
  discountPercentage?: number;
  image: string;
  imageAlt: string;
  quantity: number;
  storeName?: string;
}

export interface AddToCartResult {
  added: boolean;
  reason?: "out_of_stock" | "invalid_quantity";
  quantity: number;
}
