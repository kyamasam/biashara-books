import { useEffect, useState } from "react";
import { useApiQuery } from "@/hooks/use-api";
import type { Sale } from "@/types/sales";

const POLL_INTERVAL_MS = 3_000;
const POLL_TIMEOUT_MS = 90_000;

/**
 * Polls a pending M-PESA sale until the STK push completes or fails,
 * giving up after 90s (same window as the mobile app).
 */
export const useSaleStatus = (saleId: string | null) => {
  // Remember which sale ran out of time; a new saleId is never considered expired.
  const [expiredSaleId, setExpiredSaleId] = useState<string | null>(null);

  useEffect(() => {
    if (!saleId) return;
    const timer = setTimeout(() => setExpiredSaleId(saleId), POLL_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [saleId]);

  const expired = !!saleId && expiredSaleId === saleId;

  const query = useApiQuery<Sale>(`/sales/${saleId}`, {
    enabled: !!saleId && !expired,
    refetchInterval: (q) =>
      q.state.data?.saleStatus === "pending" || !q.state.data
        ? POLL_INTERVAL_MS
        : false,
  });

  const status = query.data?.saleStatus ?? "pending";
  return { sale: query.data, status, timedOut: expired && status === "pending" };
};
