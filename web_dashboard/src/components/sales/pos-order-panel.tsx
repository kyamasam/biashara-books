"use client";

import { Banknote, Minus, Plus, ShoppingBag, Smartphone, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatKes } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { usePosCartStore, usePosCartTotals, VAT_RATE } from "@/store/pos-cart-store";
import type { SalePaymentMethod } from "@/types/sales";

interface Props {
  onCheckout: (method: SalePaymentMethod) => void;
  className?: string;
}

export function PosOrderPanel({ onCheckout, className }: Props) {
  const lines = usePosCartStore((s) => s.lines);
  const setQuantity = usePosCartStore((s) => s.setQuantity);
  const remove = usePosCartStore((s) => s.remove);
  const clear = usePosCartStore((s) => s.clear);
  const { subtotal, tax, total, itemCount } = usePosCartTotals();
  const empty = lines.length === 0;

  return (
    <aside className={cn("flex flex-col rounded-2xl border border-neutral-border bg-card", className)}>
      <div className="flex items-center justify-between border-b border-neutral-border px-5 py-4">
        <div className="flex items-center gap-2">
          <ShoppingBag className="size-5" />
          <h2 className="text-base font-bold">Current order</h2>
          {itemCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
              {itemCount}
            </span>
          )}
        </div>
        {!empty && (
          <button type="button" onClick={clear} className="text-xs font-medium text-error hover:underline">
            Clear all
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {empty ? (
          <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 text-center text-neutral-muted">
            <ShoppingBag className="size-10 opacity-40" />
            <p className="text-sm">Tap a product to add it to the order.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="rounded-xl border border-neutral-border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 truncate text-sm font-semibold">{product.name}</p>
                  <button
                    type="button"
                    aria-label={`Remove ${product.name}`}
                    onClick={() => remove(product.id)}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-error-muted text-error transition hover:bg-error hover:text-white"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-error">
                    {formatKes(product.price)} × {quantity} = {formatKes(product.price * quantity)}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${product.name}`}
                      onClick={() => setQuantity(product.id, quantity - 1)}
                      className="flex size-6 items-center justify-center rounded-full bg-neutral-background text-foreground hover:bg-neutral-border"
                    >
                      <Minus className="size-3" strokeWidth={3} />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold">{quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${product.name}`}
                      onClick={() => setQuantity(product.id, quantity + 1)}
                      className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Plus className="size-3" strokeWidth={3} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-neutral-border px-5 py-4">
        <dl aria-live="polite" className="space-y-2 text-sm">
          <div className="flex justify-between text-secondary-muted">
            <dt>Sub total</dt>
            <dd className="font-medium text-foreground">{formatKes(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-secondary-muted">
            <dt>VAT ({Math.round(VAT_RATE * 100)}%)</dt>
            <dd className="font-medium text-foreground">{formatKes(tax)}</dd>
          </div>
          <div className="flex justify-between border-t border-dashed border-neutral-border pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd>{formatKes(total)}</dd>
          </div>
        </dl>

        <div className="mt-4 grid gap-2">
          <Button
            size="lg"
            disabled={empty}
            onClick={() => onCheckout("mpesa")}
            className="h-11 rounded-xl bg-success text-white hover:bg-success/90"
          >
            <Smartphone /> Charge via M-PESA
          </Button>
          <Button
            size="lg"
            disabled={empty}
            onClick={() => onCheckout("cash")}
            className="h-11 rounded-xl bg-neutral text-white hover:bg-neutral/90"
          >
            <Banknote /> Cash payment
          </Button>
        </div>
      </div>
    </aside>
  );
}
