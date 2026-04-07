'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  emoji: string;
  size: string;
  colorName: string;
  color: string;
  branding: string;
  qty: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string, size: string) => void;
  updateQty: (id: string, size: string, delta: number) => void;
  clearCart: () => void;
  total: () => number;
  count: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        set((state) => {
          const existing = state.items.find(
            (i) => i.id === item.id && i.size === item.size && i.colorName === item.colorName
          );
          if (existing) {
            return { items: state.items.map((i) => i.id === item.id && i.size === item.size && i.colorName === item.colorName ? { ...i, qty: i.qty + item.qty } : i) };
          }
          return { items: [...state.items, item] };
        });
      },
      removeItem: (id, size) => set((state) => ({ items: state.items.filter((i) => !(i.id === id && i.size === size)) })),
      updateQty: (id, size, delta) => set((state) => ({
        items: state.items.map((i) => (i.id === id && i.size === size ? { ...i, qty: Math.max(1, i.qty + delta) } : i)).filter((i) => i.qty > 0),
      })),
      clearCart: () => set({ items: [] }),
      total: () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
      count: () => get().items.reduce((s, i) => s + i.qty, 0),
    }),
    { name: 'prowear-cart' }
  )
);
