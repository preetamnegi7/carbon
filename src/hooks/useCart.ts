"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  qty: number;
};

const STORAGE_KEY = "carbonfusion_cart";

const readCart = (): CartItem[] => {
  if (typeof window === "undefined") {
    return [];
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
};

const listeners = new Set<() => void>();
let cachedItems: CartItem[] = [];
let hydrated = false;

const ensureCache = () => {
  if (!hydrated && typeof window !== "undefined") {
    cachedItems = readCart();
    hydrated = true;
  }
};

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  ensureCache();
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedItems = readCart();
      emitChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
};

const getSnapshot = () => {
  ensureCache();
  return cachedItems;
};

const getServerSnapshot = () => cachedItems;

const writeCart = (items: CartItem[]) => {
  if (typeof window === "undefined") return;
  cachedItems = items;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  emitChange();
};

export const useCart = () => {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const addItem = useCallback((item: CartItem, qty = 1) => {
    const current = readCart();
    const existing = current.find((entry) => entry.productId === item.productId);
    if (existing) {
      writeCart(
        current.map((entry) =>
          entry.productId === item.productId
            ? { ...entry, qty: entry.qty + qty }
            : entry
        )
      );
      return;
    }
    writeCart([...current, { ...item, qty: Math.max(1, qty) }]);
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    const current = readCart();
    writeCart(
      current
        .map((entry) =>
          entry.productId === productId
            ? { ...entry, qty: Math.max(1, qty) }
            : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    const current = readCart();
    writeCart(current.filter((entry) => entry.productId !== productId));
  }, []);

  const clear = useCallback(() => {
    writeCart([]);
  }, []);

  return {
    items,
    subtotal,
    addItem,
    updateQty,
    removeItem,
    clear,
  };
};
