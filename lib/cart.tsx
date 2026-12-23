"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { normalizeQuantity, parseStoredCart, type CartItem } from "@/lib/cart-domain";

export type { CartItem } from "@/lib/cart-domain";

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  total: number;
  count: number;
};

const CartContext = createContext<CartContextValue | null>(null);
function createCartStore(storageKey: string) {
  const EMPTY_STATE = { items: [] as CartItem[], ready: false };
  let state = EMPTY_STATE;
  const listeners = new Set<() => void>();

  function readStorage() {
    try {
      return parseStoredCart(localStorage.getItem(storageKey));
    } catch { return []; }
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state.items));
    } catch { /* The cart remains usable when browser storage is unavailable. */ }
  }

  function emit() { listeners.forEach((listener) => listener()); }

  function syncStorage() {
    state = { items: readStorage(), ready: true };
    emit();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) {
      state = { items: readStorage(), ready: true };
      persist();
      window.addEventListener("storage", syncStorage);
    }
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener("storage", syncStorage);
    };
  }

  function getSnapshot() { return state; }
  function getServerSnapshot() { return EMPTY_STATE; }

  function updateItems(update: (items: CartItem[]) => CartItem[]) {
    state = { items: update(state.ready ? state.items : readStorage()), ready: true };
    persist();
    emit();
  }

  const addItem = (item: Omit<CartItem, "id">) => updateItems((items) => {
    const existing = items.find((entry) => entry.slug === item.slug && entry.model === item.model && entry.size === item.size);
    if (existing) return items.map((entry) => entry.id === existing.id ? { ...entry, quantity: normalizeQuantity(entry.quantity + item.quantity) } : entry);
    return [...items, { ...item, quantity: normalizeQuantity(item.quantity), id: crypto.randomUUID() }];
  });
  const removeItem = (id: string) => updateItems((items) => items.filter((item) => item.id !== id));
  const updateQuantity = (id: string, quantity: number) => updateItems((items) => items.map((item) => item.id === id ? { ...item, quantity: normalizeQuantity(quantity, item.quantity) } : item));
  const clear = () => updateItems(() => []);

  return { subscribe, getSnapshot, getServerSnapshot, addItem, removeItem, updateQuantity, clear };
}

const store = createCartStore("rt-imports-cart");
const previewStore = createCartStore("rt-imports-preview-cart");

export function CartProvider({ children, preview = false }: { children: React.ReactNode; preview?: boolean }) {
  const { subscribe, getSnapshot, getServerSnapshot, addItem, removeItem, updateQuantity, clear } = preview ? previewStore : store;
  const { items, ready } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return <CartContext.Provider value={{ items, ready, addItem, removeItem, updateQuantity, clear, total, count }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
