import { apiPost } from "@/lib/api-client";
import type { AiChatRequest, AiChatResponse } from "@/types/ai-assistant";

/**
 * Sends a customer message and session conversation history to the AI
 * grocery assistant endpoint.
 */
export function sendAiChatMessage(
  input: AiChatRequest,
  signal?: AbortSignal
): Promise<AiChatResponse> {
  return apiPost<AiChatResponse>("/ai-assistant/chat", input, { signal });
}
