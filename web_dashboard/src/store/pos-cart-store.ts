import { create } from "zustand";
import type { CartLine, PosProduct } from "@/types/sales";

/** Matches the VAT rate applied server-side in SalesService. */
export const VAT_RATE = 0.16;

interface PosCartState {
  lines: CartLine[];
  add: (product: PosProduct) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export const usePosCartStore = create<PosCartState>((set) => ({
  lines: [],
  add: (product) =>
    set((state) => {
      const existing = state.lines.find((l) => l.product.id === product.id);
      if (existing) {
        return {
          lines: state.lines.map((l) =>
            l.product.id === product.id ? { ...l, quantity: l.quantity + 1 } : l,
          ),
        };
      }
      return { lines: [...state.lines, { product, quantity: 1 }] };
    }),
  setQuantity: (productId, quantity) =>
    set((state) => ({
      lines:
        quantity <= 0
          ? state.lines.filter((l) => l.product.id !== productId)
          : state.lines.map((l) =>
              l.product.id === productId ? { ...l, quantity } : l,
            ),
    })),
  remove: (productId) =>
    set((state) => ({
      lines: state.lines.filter((l) => l.product.id !== productId),
    })),
  clear: () => set({ lines: [] }),
}));

const round2 = (n: number) => Math.round(n * 100) / 100;

export const getCartTotals = (lines: CartLine[]) => {
  const subtotal = round2(
    lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0),
  );
  const tax = round2(subtotal * VAT_RATE);
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  return { subtotal, tax, total: round2(subtotal + tax), itemCount };
};

/** Cart totals, recomputed only when the lines change. */
export const usePosCartTotals = () => getCartTotals(usePosCartStore((s) => s.lines));
