"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useSession } from "@/lib/auth-client";
import {
  calculateCartCount,
  CART_STORAGE_KEY,
  readCartFromStorage,
  upsertCartItem,
  writeCartToStorage,
} from "@/lib/cart-storage";
import {
  aggregateGuestCartItems,
  synchronizeGuestCart,
} from "@/lib/cart-merge";
import { normalizeUserRole } from "@/lib/roles";
import {
  addCartItem,
  fetchCart,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/carts";
import type {
  AddToCartResult,
  CartItem,
  CartResponse,
  CartResponseItem,
} from "@/types/cart";
import type { Product } from "@/types/product";

export interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  addItem: (product: Product, quantity?: number) => AddToCartResult;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
}

interface ApiCartState {
  userId: string | null;
  sessionKey: string | null;
  items: CartItem[];
  isLoading: boolean;
  error: string | null;
}

const EMPTY_CART: CartItem[] = [];
const INITIAL_API_CART_STATE: ApiCartState = {
  userId: null,
  sessionKey: null,
  items: EMPTY_CART,
  isLoading: false,
  error: null,
};
const listeners = new Set<() => void>();
let cachedItems: CartItem[] | null = null;

function getSnapshot(): CartItem[] {
  if (cachedItems === null) {
    cachedItems = readCartFromStorage();
  }
  return cachedItems;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function emitCartChange(nextItems: CartItem[]): void {
  cachedItems = nextItems;
  writeCartToStorage(nextItems);
  listeners.forEach((listener) => listener());
}

function clearGuestCartStorageAfterSync(): void {
  cachedItems = [];

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  }

  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) {
      cachedItems = readCartFromStorage();
      listeners.forEach((cb) => cb());
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function subscribeHydration(): () => void {
  return () => {};
}

function mapApiCartItem(item: CartResponseItem): CartItem {
  const price = typeof item.price === "number" ? item.price : 0;
  const validDiscountedPrice =
    typeof item.discountedPrice === "number" &&
    item.discountedPrice > 0 &&
    (item.price === null || item.discountedPrice < item.price)
      ? item.discountedPrice
      : null;
  const discountPercentage =
    validDiscountedPrice !== null && price > 0
      ? Math.round(((price - validDiscountedPrice) / price) * 100)
      : 0;
  const hasDiscount = validDiscountedPrice !== null && discountPercentage > 0;
  const name = item.name ?? "Unavailable product";

  return {
    productId: item.productId,
    name,
    category: "",
    unit: item.unit ?? "",
    price,
    discountedPrice: hasDiscount ? validDiscountedPrice : undefined,
    discountPercentage: hasDiscount ? discountPercentage : undefined,
    image: item.imageUrl ?? "",
    imageAlt: name,
    quantity: item.quantity,
    storeName: item.storeName ?? undefined,
    stockQuantity: item.stockQuantity,
    isAvailable: item.isAvailable,
    unavailableReason: item.unavailableReason,
    subtotal: item.subtotal,
  };
}

function mapApiCartItems(cart: CartResponse): CartItem[] {
  return cart.items.map(mapApiCartItem);
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    const message = error.message.trim();
    if (message) return message;
  }

  return fallback;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const guestItems = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const { data: session, isPending: isSessionPending } = useSession();
  const sessionUser = session?.user ?? null;
  const customerUserId =
    !isSessionPending &&
    sessionUser !== null &&
    typeof sessionUser.id === "string" &&
    normalizeUserRole((sessionUser as { role?: unknown }).role) === "CUSTOMER"
      ? sessionUser.id
      : null;
  const customerSessionKey = customerUserId
    ? `${session?.session?.id ?? customerUserId}:${customerUserId}`
    : null;

  const [apiCartState, setApiCartState] = useState<ApiCartState>(
    INITIAL_API_CART_STATE
  );
  const apiCartStateRef = useRef<ApiCartState>(INITIAL_API_CART_STATE);
  const customerUserIdRef = useRef<string | null>(customerUserId);
  const customerSessionKeyRef = useRef<string | null>(customerSessionKey);
  const operationIdRef = useRef(0);
  const mutationQueueRef = useRef<Promise<void>>(Promise.resolve());
  const guestCartSyncPromiseRef = useRef<{
    key: string;
    promise: Promise<CartResponse>;
  } | null>(null);

  const commitApiState = useCallback((nextState: ApiCartState) => {
    apiCartStateRef.current = nextState;
    setApiCartState(nextState);
  }, []);

  useEffect(() => {
    customerUserIdRef.current = customerUserId;
    customerSessionKeyRef.current = customerSessionKey;
  }, [customerUserId, customerSessionKey]);

  useEffect(() => {
    operationIdRef.current += 1;

    if (!customerUserId || !customerSessionKey) {
      return;
    }

    const userId = customerUserId;
    const sessionKey = customerSessionKey;
    const syncKey = `${userId}:${sessionKey}`;
    const loadOperationId = operationIdRef.current;
    const controller = new AbortController();
    let isActive = true;

    const isCurrent = () =>
      isActive &&
      customerUserIdRef.current === userId &&
      customerSessionKeyRef.current === sessionKey &&
      operationIdRef.current === loadOperationId;

    const commitCart = (cart: CartResponse) => {
      if (!isCurrent()) {
        return;
      }

      commitApiState({
        userId,
        sessionKey,
        items: mapApiCartItems(cart),
        isLoading: false,
        error: null,
      });
    };

    const handleCartError = (error: unknown) => {
      if (!isCurrent()) {
        return;
      }

      commitApiState({
        userId,
        sessionKey,
        items: EMPTY_CART,
        isLoading: false,
        error: getErrorMessage(
          error,
          "Unable to load your cart. Please try again."
        ),
      });
    };

    const existingSync = guestCartSyncPromiseRef.current;

    if (existingSync?.key === syncKey) {
      existingSync.promise.then(commitCart).catch(handleCartError);

      return () => {
        isActive = false;
      };
    }

    const loadCart = async (): Promise<CartResponse> => {
      const cart = await fetchCart(controller.signal);
      const guestItems = aggregateGuestCartItems(readCartFromStorage());

      if (guestItems.length === 0) {
        return cart;
      }

      const inFlightSync = guestCartSyncPromiseRef.current;

      if (inFlightSync?.key === syncKey) {
        return inFlightSync.promise;
      }

      const syncPromise = synchronizeGuestCart({
        guestItems,
        initialCart: cart,
        fetchCart: (signal) => fetchCart(signal),
        addCartItem: (input, signal) => addCartItem(input, signal),
        updateCartItemQuantity: (productId, input, signal) =>
          updateCartItemQuantity(productId, input, signal),
        removeCartItem: (productId, signal) =>
          removeCartItem(productId, signal),
        onSynced: clearGuestCartStorageAfterSync,
      }).then((result) => result.cart);

      guestCartSyncPromiseRef.current = {
        key: syncKey,
        promise: syncPromise,
      };

      void syncPromise
        .finally(() => {
          if (
            guestCartSyncPromiseRef.current?.key === syncKey &&
            guestCartSyncPromiseRef.current.promise === syncPromise
          ) {
            guestCartSyncPromiseRef.current = null;
          }
        })
        .catch(() => {});

      return syncPromise;
    };

    loadCart().then(commitCart).catch(handleCartError);

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [customerUserId, customerSessionKey, commitApiState]);

  const enqueueMutation = useCallback((task: () => Promise<void>) => {
    mutationQueueRef.current = mutationQueueRef.current
      .then(task, task)
      .catch((error: unknown) => {
        console.error("Unexpected cart operation error:", error);
      });
  }, []);

  const recoverCartAfterError = useCallback(
    async (
      userId: string,
      sessionKey: string,
      operationId: number,
      message: string,
      fallbackItems: CartItem[]
    ) => {
      if (
        customerUserIdRef.current !== userId ||
        customerSessionKeyRef.current !== sessionKey ||
        operationIdRef.current !== operationId
      ) {
        return;
      }

      try {
        const cart = await fetchCart();

        if (
          customerUserIdRef.current !== userId ||
          customerSessionKeyRef.current !== sessionKey ||
          operationIdRef.current !== operationId
        ) {
          return;
        }

        commitApiState({
          userId,
          sessionKey,
          items: mapApiCartItems(cart),
          isLoading: false,
          error: message,
        });
      } catch {
        if (
          customerUserIdRef.current !== userId ||
          customerSessionKeyRef.current !== sessionKey ||
          operationIdRef.current !== operationId
        ) {
          return;
        }

        commitApiState({
          userId,
          sessionKey,
          items: fallbackItems,
          isLoading: false,
          error: message,
        });
      }
    },
    [commitApiState]
  );

  const addItem = useCallback(
    (product: Product, quantity = 1): AddToCartResult => {
      if (!product.isAvailable) {
        return { added: false, reason: "out_of_stock", quantity: 0 };
      }

      if (!Number.isFinite(quantity) || quantity < 1) {
        return { added: false, reason: "invalid_quantity", quantity: 0 };
      }

      const safeQuantity = Math.floor(quantity);

      if (customerUserId && customerSessionKey) {
        const userId = customerUserId;
        const sessionKey = customerSessionKey;
        const previousState =
          apiCartStateRef.current.userId === userId &&
          apiCartStateRef.current.sessionKey === sessionKey
            ? apiCartStateRef.current
            : {
                userId,
                sessionKey,
                items: EMPTY_CART,
                isLoading: false,
                error: null,
              };
        const previousItems = previousState.items;
        const nextItems = upsertCartItem(
          previousItems,
          product,
          safeQuantity
        );

        commitApiState({
          ...previousState,
          userId,
          sessionKey,
          items: nextItems,
          error: null,
        });

        const operationId = operationIdRef.current + 1;
        operationIdRef.current = operationId;

        enqueueMutation(async () => {
          if (customerUserIdRef.current !== userId) return;
          if (customerSessionKeyRef.current !== sessionKey) return;

          try {
            await addCartItem({
              productId: product.id,
              quantity: safeQuantity,
            });

            if (
              customerUserIdRef.current !== userId ||
              customerSessionKeyRef.current !== sessionKey ||
              operationIdRef.current !== operationId
            ) {
              return;
            }

            const cart = await fetchCart();

            if (
              customerUserIdRef.current !== userId ||
              customerSessionKeyRef.current !== sessionKey ||
              operationIdRef.current !== operationId
            ) {
              return;
            }

            commitApiState({
              userId,
              sessionKey,
              items: mapApiCartItems(cart),
              isLoading: false,
              error: null,
            });
          } catch (error) {
            if (
              customerUserIdRef.current !== userId ||
              customerSessionKeyRef.current !== sessionKey ||
              operationIdRef.current !== operationId
            ) {
              return;
            }

            await recoverCartAfterError(
              userId,
              sessionKey,
              operationId,
              getErrorMessage(
                error,
                "Unable to add this item to your cart. Please try again."
              ),
              previousItems
            );
          }
        });

        const target = nextItems.find((item) => item.productId === product.id);
        return { added: true, quantity: target?.quantity ?? safeQuantity };
      }

      const currentItems = getSnapshot();
      const nextItems = upsertCartItem(currentItems, product, safeQuantity);
      emitCartChange(nextItems);

      const target = nextItems.find((item) => item.productId === product.id);
      return { added: true, quantity: target?.quantity ?? safeQuantity };
    },
    [
      customerUserId,
      customerSessionKey,
      commitApiState,
      enqueueMutation,
      recoverCartAfterError,
    ]
  );

  const removeItem = useCallback(
    (productId: string) => {
      if (customerUserId && customerSessionKey) {
        const userId = customerUserId;
        const sessionKey = customerSessionKey;
        const previousState =
          apiCartStateRef.current.userId === userId &&
          apiCartStateRef.current.sessionKey === sessionKey
            ? apiCartStateRef.current
            : {
                userId,
                sessionKey,
                items: EMPTY_CART,
                isLoading: false,
                error: null,
              };
        const previousItems = previousState.items;

        if (!previousItems.some((item) => item.productId === productId)) {
          return;
        }

        const nextItems = previousItems.filter(
          (item) => item.productId !== productId
        );

        commitApiState({
          ...previousState,
          userId,
          sessionKey,
          items: nextItems,
          error: null,
        });

        const operationId = operationIdRef.current + 1;
        operationIdRef.current = operationId;

        enqueueMutation(async () => {
          if (customerUserIdRef.current !== userId) return;
          if (customerSessionKeyRef.current !== sessionKey) return;

          try {
            const cart = await removeCartItem(productId);

            if (
              customerUserIdRef.current !== userId ||
              customerSessionKeyRef.current !== sessionKey ||
              operationIdRef.current !== operationId
            ) {
              return;
            }

            commitApiState({
              userId,
              sessionKey,
              items: mapApiCartItems(cart),
              isLoading: false,
              error: null,
            });
          } catch (error) {
            if (
              customerUserIdRef.current !== userId ||
              customerSessionKeyRef.current !== sessionKey ||
              operationIdRef.current !== operationId
            ) {
              return;
            }

            await recoverCartAfterError(
              userId,
              sessionKey,
              operationId,
              getErrorMessage(
                error,
                "Unable to remove this item from your cart. Please try again."
              ),
              previousItems
            );
          }
        });

        return;
      }

      const currentItems = getSnapshot();
      const nextItems = currentItems.filter(
        (item) => item.productId !== productId
      );
      emitCartChange(nextItems);
    },
    [
      customerUserId,
      customerSessionKey,
      commitApiState,
      enqueueMutation,
      recoverCartAfterError,
    ]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (customerUserId && customerSessionKey) {
        if (!Number.isFinite(quantity)) return;

        const safeQuantity = Math.floor(quantity);

        if (safeQuantity <= 0) {
          removeItem(productId);
          return;
        }

        const userId = customerUserId;
        const sessionKey = customerSessionKey;
        const previousState =
          apiCartStateRef.current.userId === userId &&
          apiCartStateRef.current.sessionKey === sessionKey
            ? apiCartStateRef.current
            : {
                userId,
                sessionKey,
                items: EMPTY_CART,
                isLoading: false,
                error: null,
              };
        const previousItems = previousState.items;

        if (!previousItems.some((item) => item.productId === productId)) {
          return;
        }

        const nextItems = previousItems.map((item) =>
          item.productId === productId
            ? { ...item, quantity: safeQuantity }
            : item
        );

        commitApiState({
          ...previousState,
          userId,
          sessionKey,
          items: nextItems,
          error: null,
        });

        const operationId = operationIdRef.current + 1;
        operationIdRef.current = operationId;

        enqueueMutation(async () => {
          if (customerUserIdRef.current !== userId) return;
          if (customerSessionKeyRef.current !== sessionKey) return;

          try {
            const cart = await updateCartItemQuantity(productId, {
              quantity: safeQuantity,
            });

            if (
              customerUserIdRef.current !== userId ||
              customerSessionKeyRef.current !== sessionKey ||
              operationIdRef.current !== operationId
            ) {
              return;
            }

            commitApiState({
              userId,
              sessionKey,
              items: mapApiCartItems(cart),
              isLoading: false,
              error: null,
            });
          } catch (error) {
            if (
              customerUserIdRef.current !== userId ||
              customerSessionKeyRef.current !== sessionKey ||
              operationIdRef.current !== operationId
            ) {
              return;
            }

            await recoverCartAfterError(
              userId,
              sessionKey,
              operationId,
              getErrorMessage(
                error,
                "Unable to update this item in your cart. Please try again."
              ),
              previousItems
            );
          }
        });

        return;
      }

      const currentItems = getSnapshot();
      const nextItems =
        quantity <= 0
          ? currentItems.filter((item) => item.productId !== productId)
          : currentItems.map((item) =>
              item.productId === productId
                ? { ...item, quantity: Math.floor(quantity) }
                : item
            );
      emitCartChange(nextItems);
    },
    [
      customerUserId,
      customerSessionKey,
      removeItem,
      commitApiState,
      enqueueMutation,
      recoverCartAfterError,
    ]
  );

  const clearCart = useCallback(() => {
    if (customerUserId && customerSessionKey) {
      const userId = customerUserId;
      const sessionKey = customerSessionKey;
      const previousState =
        apiCartStateRef.current.userId === userId &&
        apiCartStateRef.current.sessionKey === sessionKey
          ? apiCartStateRef.current
          : {
              userId,
              sessionKey,
              items: EMPTY_CART,
              isLoading: false,
              error: null,
            };
      const previousItems = previousState.items;

      if (previousItems.length === 0) return;

      const productIds = previousItems.map((item) => item.productId);

      commitApiState({
        ...previousState,
        userId,
        sessionKey,
        items: EMPTY_CART,
        error: null,
      });

      const operationId = operationIdRef.current + 1;
      operationIdRef.current = operationId;

      enqueueMutation(async () => {
        if (customerUserIdRef.current !== userId) return;
        if (customerSessionKeyRef.current !== sessionKey) return;

        try {
          const results = await Promise.allSettled(
            productIds.map((productId) => removeCartItem(productId))
          );
          const failedResult = results.find(
            (result) => result.status === "rejected"
          );

          if (failedResult && failedResult.status === "rejected") {
            throw failedResult.reason;
          }

          if (
            customerUserIdRef.current !== userId ||
            customerSessionKeyRef.current !== sessionKey ||
            operationIdRef.current !== operationId
          ) {
            return;
          }

          const cart = await fetchCart();

          if (
            customerUserIdRef.current !== userId ||
            customerSessionKeyRef.current !== sessionKey ||
            operationIdRef.current !== operationId
          ) {
            return;
          }

          commitApiState({
            userId,
            sessionKey,
            items: mapApiCartItems(cart),
            isLoading: false,
            error: null,
          });
        } catch (error) {
          if (
            customerUserIdRef.current !== userId ||
            customerSessionKeyRef.current !== sessionKey ||
            operationIdRef.current !== operationId
          ) {
            return;
          }

          await recoverCartAfterError(
            userId,
            sessionKey,
            operationId,
            getErrorMessage(
              error,
              "Unable to clear your cart. Please try again."
            ),
            previousItems
          );
        }
      });

      return;
    }

    emitCartChange([]);
  }, [
    customerUserId,
    customerSessionKey,
    commitApiState,
    enqueueMutation,
    recoverCartAfterError,
  ]);

  const hasApiCartState = Boolean(
    customerUserId &&
      customerSessionKey &&
      apiCartState.userId === customerUserId &&
      apiCartState.sessionKey === customerSessionKey
  );
  const items = isSessionPending
    ? EMPTY_CART
    : customerUserId
      ? hasApiCartState
        ? apiCartState.items
        : EMPTY_CART
      : guestItems;
  const isLoading =
    isSessionPending ||
    Boolean(customerUserId && (!hasApiCartState || apiCartState.isLoading));
  const error = hasApiCartState ? apiCartState.error : null;
  const totalCount = useMemo(() => calculateCartCount(items), [items]);

  const refreshCart = useCallback(async () => {
    const userId = customerUserIdRef.current;
    const sessionKey = customerSessionKeyRef.current;

    if (!userId || !sessionKey) {
      return;
    }

    const refreshOperationId = ++operationIdRef.current;

    try {
      const cart = await fetchCart();

      if (
        customerUserIdRef.current !== userId ||
        customerSessionKeyRef.current !== sessionKey ||
        operationIdRef.current !== refreshOperationId
      ) {
        return;
      }

      commitApiState({
        userId,
        sessionKey,
        items: mapApiCartItems(cart),
        isLoading: false,
        error: null,
      });
    } catch {
      // Leave existing cart state intact if background refresh fails.
    }
  }, [commitApiState]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      isHydrated,
      isLoading,
      error,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshCart,
    }),
    [
      items,
      totalCount,
      isHydrated,
      isLoading,
      error,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
