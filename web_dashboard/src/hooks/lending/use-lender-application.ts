"use client";

import { useApiQuery } from "@/hooks/use-api";
import { lenderKeys } from "@/hooks/lending/keys";
import type { LoanApplication } from "@/types/lending";

export const useLenderApplication = (id: string) =>
  useApiQuery<LoanApplication>(`/lender/applications/${id}`, {
    queryKey: lenderKeys.application(id),
    enabled: !!id,
  });
