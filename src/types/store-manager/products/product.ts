export interface CreateProductInput {
  name: string;
  description: string;
  categoryId: string;
  price: string;
  discountedPrice: string;
  unit: string;
  stockQuantity: string;
}

export interface CreatedProduct {
  _id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  storeId: string;
  storeName: string;
  imageUrl: string;
  imagePublicId: string;
  price: number;
  discountedPrice: number | null;
  unit: string;
  stockQuantity: number;
  availability: boolean;
  createdAt: string;
  updatedAt: string;
}
