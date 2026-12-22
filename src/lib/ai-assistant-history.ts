import type {
  AiChatRole,
  AiConversationHistoryItem,
  AiRecommendedProduct,
} from "@/types/ai-assistant";

export const AI_MAX_MESSAGE_LENGTH = 1000;
export const AI_MAX_HISTORY_MESSAGES = 10;

export interface AiSessionMessage {
  id: string;
  role: AiChatRole;
  content: string;
  failed?: boolean;
  recommendedProducts?: AiRecommendedProduct[];
}

/**
 * Builds a sanitized, alternating `user`/`assistant` conversation history
 * from session messages, excluding any failed or unanswered user turns.
 */
export function buildConversationHistory(
  messages: AiSessionMessage[]
): AiConversationHistoryItem[] {
  const alternating: AiConversationHistoryItem[] = [];

  for (const msg of messages) {
    if (msg.failed) {
      continue;
    }

    const content = msg.content.trim().slice(0, AI_MAX_MESSAGE_LENGTH);
    if (!content) {
      continue;
    }

    if (msg.role === "user") {
      if (alternating.length > 0 && alternating[alternating.length - 1].role === "user") {
        alternating[alternating.length - 1] = { role: "user", content };
      } else {
        alternating.push({ role: "user", content });
      }
      continue;
    }

    // Only include assistant turns that follow a user turn to keep valid pairs
    if (alternating.length > 0 && alternating[alternating.length - 1].role === "user") {
      alternating.push({ role: "assistant", content });
    }
  }

  // Drop trailing unanswered user turn before the next prompt is appended
  if (alternating.length > 0 && alternating[alternating.length - 1].role === "user") {
    alternating.pop();
  }

  return alternating.slice(-AI_MAX_HISTORY_MESSAGES);
}
