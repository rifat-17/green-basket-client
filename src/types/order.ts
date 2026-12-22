export type PaymentMethod = "STRIPE" | "CASH_ON_DELIVERY";

export interface CreateOrderRequest {
  customerName: string;
  contactNumber: string;
  address: string;
  paymentMethod?: PaymentMethod;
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
  paymentMethod?: PaymentMethod;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatusResponse {
  _id: string;
  paymentMethod?: PaymentMethod | null;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  paidAt: string | null;
  createdAt: string;
  storeStatuses: CustomerOrderStoreStatus[];
}

export interface CustomerOrderStoreStatus {
  storeId: string | null;
  storeName: string | null;
  status: string;
}

export interface CustomerOrderItem {
  name: string | null;
  price?: number | null;
  quantity: number;
  subtotal?: number | null;
  storeId: string | null;
  storeName: string | null;
  storeStatus: string | null;
}

export interface CustomerOrderDeliveryInfo {
  customerName: string | null;
  contactNumber: string | null;
  address: string | null;
}

export interface CustomerOrderListItem {
  _id: string;
  createdAt: string;
  paidAt?: string | null;
  stripeSessionId?: string | null;
  totalAmount: number;
  paymentMethod?: PaymentMethod | null;
  paymentStatus: string;
  orderStatus: string;
  deliveryInfo?: CustomerOrderDeliveryInfo | null;
  items: CustomerOrderItem[];
  storeStatuses: CustomerOrderStoreStatus[];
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
