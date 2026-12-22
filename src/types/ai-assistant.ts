export type AiChatRole = "user" | "assistant";

export interface AiConversationHistoryItem {
  role: AiChatRole;
  content: string;
}

export interface AiRecommendedProduct {
  _id: string;
  name: string;
  description: string;
  unit: string;
  price: number | null;
  discountedPrice: number | null;
  effectivePrice: number | null;
  stockQuantity: number;
  storeId: string;
  storeName: string;
  categoryName: string;
}

export interface AiChatRequest {
  message: string;
  conversationHistory?: AiConversationHistoryItem[];
}

export interface AiChatResponse {
  reply: string;
  model: string;
  recommendedProducts: AiRecommendedProduct[];
}
