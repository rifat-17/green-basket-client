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
  stockQuantity?: number;
  isAvailable?: boolean;
  unavailableReason?: string | null;
  subtotal?: number;
}

export interface AddToCartResult {
  added: boolean;
  reason?: "out_of_stock" | "invalid_quantity";
  quantity: number;
}

export interface AddCartItemRequest {
  productId: string;
  quantity?: number;
}

export interface CartResponseItem {
  productId: string;
  name: string | null;
  imageUrl: string | null;
  storeName: string | null;
  price: number | null;
  discountedPrice: number | null;
  unit: string | null;
  quantity: number;
  stockQuantity: number;
  availability: boolean;
  subtotal: number;
  isAvailable: boolean;
  unavailableReason: string | null;
}

export interface CartResponse {
  items: CartResponseItem[];
  totalQuantity: number;
  totalPrice: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface StoredCartItem {
  productId: string;
  quantity: number;
}

export interface AddCartItemResponse {
  _id: string;
  userId: string;
  items: StoredCartItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateCartItemRequest {
  quantity: number;
}
