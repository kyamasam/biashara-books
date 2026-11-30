"use client";

import { useApiQuery } from "@/hooks/use-api";
import { lenderKeys } from "@/hooks/lending/keys";
import type {
  BusinessExpense,
  BusinessLoans,
  BusinessOverview,
  BusinessTransaction,
  MonthlyPerformancePoint,
  PageResponse,
} from "@/types/lending";

const base = (businessId: string) => `/lender/businesses/${businessId}`;

export const useBusinessOverview = (businessId?: string, months = 12) =>
  useApiQuery<BusinessOverview>(`${base(businessId ?? "")}/overview`, {
    params: { months },
    queryKey: lenderKeys.business(businessId ?? "", "overview", { months }),
    enabled: !!businessId,
  });

export const useBusinessPerformance = (businessId?: string, months = 12) =>
  useApiQuery<MonthlyPerformancePoint[]>(`${base(businessId ?? "")}/performance`, {
    params: { months },
    queryKey: lenderKeys.business(businessId ?? "", "performance", { months }),
    enabled: !!businessId,
  });

export const useBusinessTransactions = (businessId: string | undefined, page: number, size: number) =>
  useApiQuery<PageResponse<BusinessTransaction>>(`${base(businessId ?? "")}/transactions`, {
    params: { page, size },
    queryKey: lenderKeys.business(businessId ?? "", "transactions", { page, size }),
    enabled: !!businessId,
    placeholderData: (previous) => previous,
  });

export const useBusinessExpenses = (businessId: string | undefined, page: number, size: number) =>
  useApiQuery<PageResponse<BusinessExpense>>(`${base(businessId ?? "")}/expenses`, {
    params: { page, size },
    queryKey: lenderKeys.business(businessId ?? "", "expenses", { page, size }),
    enabled: !!businessId,
    placeholderData: (previous) => previous,
  });

export const useBusinessLoans = (businessId?: string) =>
  useApiQuery<BusinessLoans>(`${base(businessId ?? "")}/loans`, {
    queryKey: lenderKeys.business(businessId ?? "", "loans"),
    enabled: !!businessId,
  });
