"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Leaf,
  Loader2,
  RefreshCw,
  Send,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  User,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AI_MAX_HISTORY_MESSAGES,
  AI_MAX_MESSAGE_LENGTH,
  buildConversationHistory,
  type AiSessionMessage,
} from "@/lib/ai-assistant-history";
import { cn } from "@/lib/utils";
import { sendAiChatMessage } from "@/services/ai-assistant";
import type {
  AiConversationHistoryItem,
  AiRecommendedProduct,
} from "@/types/ai-assistant";
import { formatPrice } from "@/types/product";

const MAX_MESSAGE_LENGTH = AI_MAX_MESSAGE_LENGTH;
void AI_MAX_HISTORY_MESSAGES;

const SUGGESTED_QUESTIONS: ReadonlyArray<{
  label: string;
  prompt: string;
}> = [
  {
    label: "Weekly grocery list",
    prompt: "Help me build a balanced weekly grocery list for 2 people.",
  },
  {
    label: "Quick dinner ideas",
    prompt: "Suggest 3 quick 20-minute dinner ideas using fresh produce.",
  },
  {
    label: "In-stock picks",
    prompt: "Recommend fresh fruits or dairy items currently available in GreenBasket.",
  },
  {
    label: "Ingredient swaps & units",
    prompt: "What is a good substitute for buttermilk, and how much is 250g in cups?",
  },
];

interface FailedRequestState {
  messageId: string;
  message: string;
  historySnapshot: AiConversationHistoryItem[];
  errorMessage: string;
}

function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function RecommendedProductCard({ product }: { product: AiRecommendedProduct }) {
  const displayPrice =
    typeof product.effectivePrice === "number"
      ? product.effectivePrice
      : typeof product.price === "number"
        ? product.price
        : null;

  const hasDiscount =
    typeof product.discountedPrice === "number" &&
    typeof product.price === "number" &&
    product.discountedPrice < product.price;

  return (
    <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-border/80 bg-cream/60 p-3 transition-colors hover:border-forest/30">
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-charcoal leading-snug">
            {product.name}
          </p>
          {displayPrice !== null && (
            <div className="shrink-0 text-right">
              <span className="text-sm font-bold text-forest tabular-nums">
                {formatPrice(displayPrice)}
              </span>
              {hasDiscount && product.price !== null && (
                <span className="ml-1.5 text-xs text-muted-foreground line-through tabular-nums">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
          {product.unit && <span>{product.unit}</span>}
          {product.categoryName && (
            <span className="rounded-full bg-secondary px-2 py-0.5 font-medium text-forest">
              {product.categoryName}
            </span>
          )}
          {product.storeName && (
            <span className="inline-flex items-center gap-1">
              <Store className="size-3" aria-hidden="true" />
              {product.storeName}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-medium text-forest/80 tabular-nums">
          {product.stockQuantity > 0
            ? `${product.stockQuantity} in stock`
            : "Available"}
        </span>
        <Link
          href={`/shop/${encodeURIComponent(product._id)}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "xs" }),
            "border-forest/25 text-forest hover:bg-forest hover:text-cream"
          )}
        >
          View in Shop
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function AiGroceryAssistant() {
  const [messages, setMessages] = useState<AiSessionMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [failedRequest, setFailedRequest] = useState<FailedRequestState | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, failedRequest]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  async function submitMessage(
    rawText: string,
    options?: { retryState?: FailedRequestState }
  ) {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) {
      return;
    }

    const isRetry = Boolean(options?.retryState);
    const historySnapshot = options?.retryState
      ? options.retryState.historySnapshot
      : buildConversationHistory(messages);
    const targetMessageId = options?.retryState
      ? options.retryState.messageId
      : createMessageId();

    setFailedRequest(null);

    if (isRetry) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === targetMessageId ? { ...msg, failed: false } : msg
        )
      );
    } else {
      const userMessage: AiSessionMessage = {
        id: targetMessageId,
        role: "user",
        content: trimmed,
        failed: false,
      };
      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
    }

    setIsLoading(true);
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await sendAiChatMessage(
        {
          message: trimmed,
          conversationHistory: historySnapshot,
        },
        controller.signal
      );

      const assistantMessage: AiSessionMessage = {
        id: createMessageId(),
        role: "assistant",
        content: response.reply,
        recommendedProducts: Array.isArray(response.recommendedProducts)
          ? response.recommendedProducts
          : [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      const errorMessage =
        error instanceof Error && error.message.trim()
          ? error.message
          : "Something went wrong while contacting the AI assistant.";

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === targetMessageId ? { ...msg, failed: true } : msg
        )
      );
      setFailedRequest({
        messageId: targetMessageId,
        message: trimmed,
        historySnapshot,
        errorMessage,
      });
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsLoading(false);
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage(inputValue);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage(inputValue);
    }
  }

  function handleClearChat() {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setFailedRequest(null);
    setMessages([]);
    inputRef.current?.focus();
  }

  const trimmedLength = inputValue.trim().length;
  const isOverLimit = trimmedLength > MAX_MESSAGE_LENGTH;
  const canSend = trimmedLength > 0 && !isOverLimit && !isLoading;

  return (
    <section
      aria-label="AI Grocery Assistant"
      className="mx-auto flex h-[calc(100dvh-11rem)] min-h-[520px] max-h-[780px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
    >
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-cream/60 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-lime shadow-xs">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-base font-bold tracking-tight text-forest sm:text-lg">
              AI Grocery Assistant
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Meal ideas, weekly lists, unit help, and in-stock GreenBasket picks
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearChat}
            aria-label="Clear conversation history"
            className="gap-1.5 border-border text-charcoal hover:bg-muted"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            New Chat
          </Button>
        )}
      </header>

      {/* Message Feed */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-6 text-center">
            <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-secondary text-forest">
              <Leaf className="size-7" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold text-charcoal">
              How can I help with your groceries today?
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Ask about recipes, ingredient substitutes, portion conversions, or
              products currently available in our stores.
            </p>

            <div className="mt-6 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUGGESTED_QUESTIONS.map((suggestion) => (
                <button
                  key={suggestion.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void submitMessage(suggestion.prompt)}
                  className="group flex flex-col items-start rounded-xl border border-border/80 bg-cream/50 p-3.5 text-left transition-all hover:border-forest/40 hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                >
                  <span className="text-xs font-semibold tracking-wide text-forest uppercase">
                    {suggestion.label}
                  </span>
                  <span className="mt-1 text-sm text-charcoal/90 group-hover:text-forest">
                    {suggestion.prompt}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.role === "user";
            const products = message.recommendedProducts ?? [];

            return (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-2.5 sm:gap-3",
                  isUser ? "justify-end" : "justify-start"
                )}
              >
                {!isUser && (
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-forest"
                  >
                    <Sparkles className="size-4" />
                  </span>
                )}

                <div
                  className={cn(
                    "max-w-[85%] space-y-3 sm:max-w-[78%]",
                    isUser && "flex flex-col items-end"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs",
                      isUser
                        ? "rounded-tr-sm bg-forest text-cream"
                        : "rounded-tl-sm border border-border/80 bg-cream/40 text-charcoal"
                    )}
                  >
                    <span className="sr-only">
                      {isUser ? "You said: " : "Assistant replied: "}
                    </span>
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  </div>
                  {isUser && message.failed && (
                    <span className="text-[11px] font-medium text-destructive">
                      Failed to send
                    </span>
                  )}

                  {!isUser && products.length > 0 && (
                    <div
                      aria-label="Recommended GreenBasket products"
                      className="space-y-2 rounded-2xl border border-border/80 bg-card p-3.5 shadow-xs"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-forest uppercase">
                        <ShoppingBag className="size-3.5" aria-hidden="true" />
                        <span>
                          Recommended from GreenBasket ({products.length})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {products.map((product) => (
                          <RecommendedProductCard
                            key={product._id}
                            product={product}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {isUser && (
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest"
                  >
                    <User className="size-4" />
                  </span>
                )}
              </div>
            );
          })
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div
            aria-busy="true"
            className="flex items-start gap-2.5 sm:gap-3"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-forest"
            >
              <Sparkles className="size-4" />
            </span>
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border/80 bg-cream/40 px-4 py-3 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-forest" aria-hidden="true" />
              <span>Thinking about your groceries...</span>
            </div>
          </div>
        )}

        {/* Error banner with retry */}
        {failedRequest && !isLoading && (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm text-destructive sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">Unable to get a response</p>
                <p className="text-xs text-destructive/90">
                  {failedRequest.errorMessage}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                void submitMessage(failedRequest.message, {
                  retryState: failedRequest,
                })
              }
              className="shrink-0 gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-border/80 bg-cream/40 p-3 sm:p-4"
      >
        <div className="flex items-end gap-2.5">
          <div className="flex-1">
            <label htmlFor="ai-assistant-input" className="sr-only">
              Ask the AI Grocery Assistant
            </label>
            <textarea
              ref={inputRef}
              id="ai-assistant-input"
              rows={2}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={isLoading}
              placeholder="Ask for meal ideas, weekly lists, or in-stock products..."
              aria-describedby="ai-assistant-input-hint"
              className="w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={!canSend}
            aria-label="Send message"
            className="h-11 rounded-xl bg-forest px-4 text-cream hover:bg-forest/90"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Send</span>
          </Button>
        </div>

        <div
          id="ai-assistant-input-hint"
          className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground"
        >
          <span>Press Enter to send, Shift+Enter for a new line</span>
          <span
            className={cn(
              "tabular-nums",
              isOverLimit && "font-medium text-destructive"
            )}
          >
            {trimmedLength}/{MAX_MESSAGE_LENGTH}
          </span>
        </div>
      </form>
    </section>
  );
}
