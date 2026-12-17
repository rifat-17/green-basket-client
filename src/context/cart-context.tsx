"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  calculateCartCount,
  CART_STORAGE_KEY,
  readCartFromStorage,
  upsertCartItem,
  writeCartToStorage,
} from "@/lib/cart-storage";
import type { AddToCartResult, CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

export interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  isHydrated: boolean;
  addItem: (product: Product, quantity?: number) => AddToCartResult;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const EMPTY_CART: CartItem[] = [];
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

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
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
      const currentItems = getSnapshot();
      const nextItems = upsertCartItem(currentItems, product, safeQuantity);
      emitCartChange(nextItems);

      const target = nextItems.find((item) => item.productId === product.id);
      return { added: true, quantity: target?.quantity ?? safeQuantity };
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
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
    []
  );

  const removeItem = useCallback((productId: string) => {
    const currentItems = getSnapshot();
    const nextItems = currentItems.filter(
      (item) => item.productId !== productId
    );
    emitCartChange(nextItems);
  }, []);

  const clearCart = useCallback(() => {
    emitCartChange([]);
  }, []);

  const totalCount = useMemo(() => calculateCartCount(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      isHydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalCount, isHydrated, addItem, updateQuantity, removeItem, clearCart]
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
