"use client";

import { useEffect, useState } from "react";
import { PackageSearch, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePosProducts, useProductCategories } from "@/hooks/sales/use-pos-products";
import { cn } from "@/lib/utils";
import { usePosCartStore } from "@/store/pos-cart-store";
import { PosProductCard } from "./pos-product-card";

const SEARCH_DEBOUNCE_MS = 300;

const GRID = "grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4";

export function PosProductGrid() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  const { data: categories = [] } = useProductCategories();
  const { products, isLoading, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    usePosProducts(debouncedSearch, categoryId);

  const lines = usePosCartStore((s) => s.lines);
  const add = usePosCartStore((s) => s.add);
  const qtyFor = (id: string) => lines.find((l) => l.product.id === id)?.quantity ?? 0;

  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-neutral-border bg-card p-4 sm:p-5">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-muted" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search in products"
          aria-label="Search in products"
          className="h-11 rounded-xl pl-10"
        />
      </div>

      <div role="group" aria-label="Product categories" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {[{ id: null, name: "Show all" }, ...categories].map((c) => {
          const active = categoryId === c.id;
          return (
            <button
              key={c.id ?? "all"}
              type="button"
              aria-pressed={active}
              onClick={() => setCategoryId(c.id)}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-neutral-background text-secondary-muted hover:bg-neutral-border hover:text-foreground",
              )}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className={GRID}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-sm text-neutral-muted">Could not load products.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center text-neutral-muted">
          <PackageSearch className="size-10" />
          <p className="text-sm">
            {debouncedSearch || categoryId ? "No products match your filters." : "No products yet."}
          </p>
        </div>
      ) : (
        <>
          <div className={GRID}>
            {products.map((p) => (
              <PosProductCard key={p.id} product={p} quantityInCart={qtyFor(p.id)} onAdd={add} />
            ))}
          </div>
          {hasNextPage && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? "Loading…" : "Load more"}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
