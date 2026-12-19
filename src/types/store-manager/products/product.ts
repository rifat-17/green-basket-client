export interface CreateProductInput {
  name: string;
  description: string;
  categoryId: string;
  price: string;
  discountedPrice: string;
  unit: string;
  stockQuantity: string;
}

export type UpdateProductInput = CreateProductInput;

export interface StoreProduct {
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

export type CreatedProduct = StoreProduct;

export interface ProductsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface MyProductsResponse {
  products: StoreProduct[];
  pagination: ProductsPagination;
}
