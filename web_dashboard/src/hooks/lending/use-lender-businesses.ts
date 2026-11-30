"use client";

import { useApiQuery } from "@/hooks/use-api";
import { lenderKeys } from "@/hooks/lending/keys";
import type { LenderBusinessSummary } from "@/types/lending";

export const useLenderBusinesses = () =>
  useApiQuery<LenderBusinessSummary[]>("/lender/businesses", {
    queryKey: lenderKeys.businesses(),
  });
