export interface CreateOrderRequest {
  customerName: string;
  contactNumber: string;
  address: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  _id: string;
  userId: string;
  deliveryInfo: CreateOrderRequest;
  items: OrderItem[];
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatusResponse {
  _id: string;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  paidAt: string | null;
  createdAt: string;
}
