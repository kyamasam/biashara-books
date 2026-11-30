"use client";

import { useApiMutation, useApiQuery } from "@/hooks/use-api";
import { LENDER_KEY, lenderKeys } from "@/hooks/lending/keys";
import type { LendingProduct, LendingProductPayload } from "@/types/lending";

export const useLendingProducts = () =>
  useApiQuery<LendingProduct[]>("/lender/lending-products", {
    queryKey: lenderKeys.products(),
  });

export const useCreateLendingProduct = () =>
  useApiMutation<LendingProduct, LendingProductPayload>({
    method: "POST",
    url: "/lender/lending-products",
    invalidateQueries: [LENDER_KEY],
  });

export const useUpdateLendingProduct = () =>
  useApiMutation<LendingProduct, LendingProductPayload & { id: string }>({
    method: "PUT",
    url: ({ id }) => `/lender/lending-products/${id}`,
    invalidateQueries: [LENDER_KEY],
  });

export const useToggleLendingProduct = () =>
  useApiMutation<LendingProduct, { id: string; isActive: boolean }>({
    method: "PATCH",
    url: ({ id }) => `/lender/lending-products/${id}/status`,
    invalidateQueries: [LENDER_KEY],
  });
