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

export interface CustomerOrderItem {
  name: string | null;
  quantity: number;
  storeName: string | null;
}

export interface CustomerOrderListItem {
  _id: string;
  createdAt: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  items: CustomerOrderItem[];
}

export type CustomerOrdersResponse = CustomerOrderListItem[];

export interface CancelOrderResponse {
  _id: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
}
