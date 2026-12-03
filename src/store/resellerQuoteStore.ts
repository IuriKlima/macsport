import { createStore } from 'zustand/vanilla';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ResellerQuoteLine, ResellerQuoteProduct } from '@/lib/reseller-storefront';

type ResellerQuote = {
  items: ResellerQuoteLine[];
  add: (product: ResellerQuoteProduct) => void;
  setQuantity: (id: string, quantity: number) => void;
};

export function createResellerQuote(slug: string) {
  return createStore<ResellerQuote>()(persist(
    (set) => ({
      items: [],
      add: product => set(({ items }) => {
        const current = items.find(item => item.id === product.id);
        if (!current) return { items: [...items, { ...product, quantity: 1 }] };
        return {
          items: items.map(item => item.id === product.id
            ? { ...product, quantity: current.quantity + 1 }
            : item),
        };
      }),
      setQuantity: (id, quantity) => set(({ items }) => ({
        items: quantity > 0
          ? items.map(item => item.id === id ? { ...item, quantity } : item)
          : items.filter(item => item.id !== id),
      })),
    }),
    {
      name: 'macsport:revenda:cotacao:' + slug,
      storage: createJSONStorage(() => window.localStorage),
      skipHydration: true,
      partialize: ({ items }) => ({ items }),
    },
  ));
}
