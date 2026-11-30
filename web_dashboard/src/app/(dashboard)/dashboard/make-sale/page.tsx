"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { PosOrderPanel } from "@/components/sales/pos-order-panel";
import { PosPaymentDialog } from "@/components/sales/pos-payment-dialog";
import { PosProductGrid } from "@/components/sales/pos-product-grid";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { formatKes } from "@/lib/currency";
import { usePosCartTotals } from "@/store/pos-cart-store";
import type { SalePaymentMethod } from "@/types/sales";

export default function MakeSalePage() {
  const [paymentMethod, setPaymentMethod] = useState<SalePaymentMethod | null>(null);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const { total, itemCount } = usePosCartTotals();

  const checkout = (method: SalePaymentMethod) => {
    setOrderSheetOpen(false);
    setPaymentMethod(method);
  };

  return (
    <div className="flex flex-col gap-5 pb-20 lg:pb-0">
      <div>
        <p className="text-xs text-neutral-muted">Dashboard • Make Sale</p>
        <h1 className="text-2xl font-bold">Point of Sale (POS)</h1>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <PosProductGrid />
        <PosOrderPanel
          onCheckout={checkout}
          className="sticky top-[88px] hidden max-h-[calc(100vh-112px)] lg:flex"
        />
      </div>

      {/* Below lg the order lives in a bottom sheet opened from a summary bar. */}
      {itemCount > 0 && (
        <button
          type="button"
          onClick={() => setOrderSheetOpen(true)}
          aria-label={`View order: ${itemCount} items, ${formatKes(total)}`}
          className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-between rounded-2xl bg-neutral px-5 py-4 text-white shadow-lg lg:hidden"
        >
          <span className="flex items-center gap-2 font-semibold">
            <ShoppingBag className="size-5" /> View order ({itemCount})
          </span>
          <span className="font-bold">{formatKes(total)}</span>
        </button>
      )}
      <Sheet open={orderSheetOpen} onOpenChange={setOrderSheetOpen}>
        <SheetContent side="bottom" className="max-h-[90vh] gap-0 rounded-t-2xl p-0 lg:hidden">
          <SheetTitle className="sr-only">Current order</SheetTitle>
          <PosOrderPanel onCheckout={checkout} className="max-h-[90vh] border-0" />
        </SheetContent>
      </Sheet>

      <PosPaymentDialog method={paymentMethod} onClose={() => setPaymentMethod(null)} />
    </div>
  );
}
