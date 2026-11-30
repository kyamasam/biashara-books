"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Smartphone, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateSale } from "@/hooks/sales/use-create-sale";
import { POS_PRODUCTS_KEY } from "@/hooks/sales/use-pos-products";
import { useSaleStatus } from "@/hooks/sales/use-sale-status";
import { getErrorMessage } from "@/hooks/use-api";
import { formatKes } from "@/lib/currency";
import { getCartTotals, usePosCartStore } from "@/store/pos-cart-store";
import type { CartLine, SalePaymentMethod } from "@/types/sales";

type Step = "form" | "waiting" | "success" | "failed";

interface Receipt {
  saleId: string;
  lines: CartLine[];
  total: number;
  change: number;
  method: SalePaymentMethod;
}

/** Accepts 07XX…, 7XX…, +2547XX… or 2547XX… and returns 2547XXXXXXXX, or null. */
const normalizeKenyanPhone = (raw: string): string | null => {
  const digits = raw.replace(/\D/g, "");
  const local = digits.startsWith("254") ? digits.slice(3) : digits.replace(/^0/, "");
  return /^[17]\d{8}$/.test(local) ? `254${local}` : null;
};

const parseAmount = (raw: string) => Number(raw.replace(/,/g, "")) || 0;

const MPESA_FAILED_MESSAGE = "The customer cancelled or the M-PESA payment failed.";
const MPESA_TIMEOUT_MESSAGE =
  "We didn't get a confirmation from M-PESA in time. Check the transaction before retrying.";

interface Props {
  method: SalePaymentMethod | null;
  onClose: () => void;
}

/**
 * The flow is only mounted while the dialog is open and is keyed by method,
 * so every open starts from a fresh state.
 */
export function PosPaymentDialog({ method, onClose }: Props) {
  return (
    <Dialog open={!!method} onOpenChange={(open) => !open && onClose()}>
      {method && <PaymentFlow key={method} method={method} onClose={onClose} />}
    </Dialog>
  );
}

interface FlowProps {
  method: SalePaymentMethod;
  onClose: () => void;
}

function PaymentFlow({ method, onClose }: FlowProps) {
  const queryClient = useQueryClient();
  const lines = usePosCartStore((s) => s.lines);
  const clearCart = usePosCartStore((s) => s.clear);
  const { total } = getCartTotals(lines);

  const [localStep, setLocalStep] = useState<"form" | "success">("form");
  const [phone, setPhone] = useState("");
  const [cashTendered, setCashTendered] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingSaleId, setPendingSaleId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const createSale = useCreateSale();
  const { status, timedOut } = useSaleStatus(pendingSaleId);

  const isMpesa = method === "mpesa";
  const tendered = parseAmount(cashTendered);
  const change = Math.max(tendered - total, 0);
  const normalizedPhone = normalizeKenyanPhone(phone);
  const canSubmit =
    !createSale.isPending && (isMpesa ? !!normalizedPhone : tendered >= total);

  // While an M-PESA sale is pending, the step follows the polled status.
  const mpesaFailure = pendingSaleId
    ? status === "failed"
      ? MPESA_FAILED_MESSAGE
      : timedOut
        ? MPESA_TIMEOUT_MESSAGE
        : null
    : null;
  const step: Step = pendingSaleId
    ? status === "completed"
      ? "success"
      : mpesaFailure
        ? "failed"
        : "waiting"
    : localStep;
  const displayError = mpesaFailure ?? error;

  const finalizeSale = useCallback(() => {
    clearCart();
    queryClient.invalidateQueries({ queryKey: [POS_PRODUCTS_KEY] });
  }, [clearCart, queryClient]);

  // Clear the cart once per completed M-PESA sale (the cart is an external store).
  const finalizedSaleRef = useRef<string | null>(null);
  useEffect(() => {
    if (!pendingSaleId || status !== "completed") return;
    if (finalizedSaleRef.current === pendingSaleId) return;
    finalizedSaleRef.current = pendingSaleId;
    finalizeSale();
  }, [pendingSaleId, status, finalizeSale]);

  const submit = async () => {
    if (!canSubmit) return;
    setError(null);
    // Snapshot before anything can clear the cart.
    const snapshot = { lines, total, method };
    try {
      const sale = await createSale.mutateAsync({
        items: lines.map((l) => ({
          inventoryId: l.product.inventoryId,
          quantity: l.quantity,
          unitPrice: l.product.price,
        })),
        amountPaid: total,
        paymentMethod: method,
        ...(isMpesa && normalizedPhone ? { customerPhone: normalizedPhone } : {}),
      });
      setReceipt({ ...snapshot, saleId: sale.id, change: isMpesa ? 0 : change });
      if (isMpesa) {
        setPendingSaleId(sale.id);
      } else {
        finalizeSale();
        setLocalStep("success");
      }
    } catch (e) {
      setError(getErrorMessage(e, "Could not complete the sale."));
    }
  };

  const retry = () => {
    setPendingSaleId(null);
    setReceipt(null);
    setError(null);
    setLocalStep("form");
  };

  const busy = step === "waiting" || createSale.isPending;
  const blockWhileBusy = (e: Event) => {
    if (busy) e.preventDefault();
  };

  return (
    <DialogContent
      className="sm:max-w-md"
      showCloseButton={!busy}
      onEscapeKeyDown={blockWhileBusy}
      onInteractOutside={blockWhileBusy}
    >
      {step === "form" && (
        <>
          <DialogHeader>
            <DialogTitle>{isMpesa ? "Charge via M-PESA" : "Cash payment"}</DialogTitle>
            <DialogDescription>
              {isMpesa
                ? "The customer will get an STK push prompt on their phone."
                : "Enter the cash received from the customer."}
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl bg-neutral-background p-4 text-center">
            <p className="text-xs text-neutral-muted">Amount due</p>
            <p className="text-2xl font-bold">{formatKes(total)}</p>
          </div>

          {isMpesa ? (
            <div className="grid gap-2">
              <Label htmlFor="pos-phone">Customer phone number</Label>
              <Input
                id="pos-phone"
                inputMode="tel"
                autoFocus
                placeholder="0712 345 678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
              {phone && !normalizedPhone && (
                <p className="text-xs text-error">Enter a valid Safaricom number.</p>
              )}
            </div>
          ) : (
            <div className="grid gap-2">
              <Label htmlFor="pos-cash">Cash received (KES)</Label>
              <Input
                id="pos-cash"
                inputMode="decimal"
                autoFocus
                placeholder={String(total)}
                value={cashTendered}
                onChange={(e) => setCashTendered(e.target.value.replace(/[^\d.,]/g, ""))}
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
              <div className="flex justify-between text-sm">
                <span className="text-neutral-muted">Change</span>
                <span className="font-semibold">{formatKes(change)}</span>
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-error-muted px-3 py-2 text-sm text-error">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={createSale.isPending}>
              Cancel
            </Button>
            <Button
              onClick={submit}
              disabled={!canSubmit}
              className={isMpesa ? "bg-success text-white hover:bg-success/90" : undefined}
            >
              {createSale.isPending && <Loader2 className="animate-spin" />}
              {isMpesa ? "Send prompt" : "Complete sale"}
            </Button>
          </DialogFooter>
        </>
      )}

      {step === "waiting" && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="relative">
            <Smartphone className="size-12 text-success" />
            <Loader2 className="absolute -right-3 -bottom-2 size-5 animate-spin text-neutral-muted" />
          </div>
          <DialogTitle>Waiting for the customer…</DialogTitle>
          <DialogDescription>
            An M-PESA prompt for {formatKes(receipt?.total ?? total)} was sent to{" "}
            {normalizedPhone}. Ask the customer to enter their PIN.
          </DialogDescription>
        </div>
      )}

      {step === "failed" && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <XCircle className="size-12 text-error" />
          <DialogTitle>Payment not completed</DialogTitle>
          <DialogDescription>{displayError}</DialogDescription>
          <DialogFooter className="mt-2 w-full sm:justify-center">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={retry}>Try again</Button>
          </DialogFooter>
        </div>
      )}

      {step === "success" && receipt && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2 text-center">
            <CheckCircle2 className="size-12 text-success" />
            <DialogTitle>Sale completed</DialogTitle>
            <DialogDescription>
              Paid {receipt.method === "mpesa" ? "via M-PESA" : "in cash"}
            </DialogDescription>
          </div>
          <ul className="divide-y divide-neutral-border rounded-xl border border-neutral-border text-sm">
            {receipt.lines.map((l) => (
              <li key={l.product.id} className="flex justify-between gap-2 px-3 py-2">
                <span className="truncate">
                  {l.quantity} × {l.product.name}
                </span>
                <span className="font-medium">{formatKes(l.product.price * l.quantity)}</span>
              </li>
            ))}
            <li className="flex justify-between px-3 py-2 font-bold">
              <span>Total (incl. VAT)</span>
              <span>{formatKes(receipt.total)}</span>
            </li>
            {receipt.change > 0 && (
              <li className="flex justify-between px-3 py-2">
                <span>Change</span>
                <span className="font-semibold">{formatKes(receipt.change)}</span>
              </li>
            )}
          </ul>
          <Button onClick={onClose} className="w-full">
            New sale
          </Button>
        </div>
      )}
    </DialogContent>
  );
}
