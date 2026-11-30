"use client";

import { formatKes } from "@/lib/currency";
import { resolveMediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { PosProduct } from "@/types/sales";
import { Package, Plus } from "lucide-react";

interface Props {
  product: PosProduct;
  quantityInCart: number;
  onAdd: (product: PosProduct) => void;
}

export function PosProductCard({ product, quantityInCart, onAdd }: Props) {
  const imageUrl = resolveMediaUrl(product.imageUrl);
  const outOfStock = product.stockQuantity <= 0;

  return (
    <button
      type="button"
      onClick={() => onAdd(product)}
      className={cn(
        "group relative flex flex-col items-center rounded-2xl border border-neutral-border bg-card p-4 text-left shadow-xs transition",
        "hover:-translate-y-0.5 hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        quantityInCart > 0 && "border-primary ring-1 ring-primary",
      )}
    >
      {quantityInCart > 0 && (
        <span className="absolute top-3 left-3 rounded-full bg-neutral px-2 py-0.5 text-xs font-semibold text-white">
          ×{quantityInCart}
        </span>
      )}
      {outOfStock && (
        <span className="absolute top-3 right-3 rounded-full bg-error-muted px-2 py-0.5 text-[10px] font-semibold text-error">
          Out of stock
        </span>
      )}

      <div className="flex w-28 h-28 w-full items-center justify-center">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={product.name}
            className="h-28 w-28 rounded-md object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-neutral-background text-neutral-muted">
            <Package className="size-10" />
          </div>
        )}
      </div>

      <div className="mt-3 flex w-full items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{product.name}</p>
          <p className="mt-1 text-sm font-bold text-error">{formatKes(product.price)}</p>
        </div>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition group-hover:scale-110">
          <Plus className="size-4" strokeWidth={3} />
        </span>
      </div>
    </button>
  );
}
