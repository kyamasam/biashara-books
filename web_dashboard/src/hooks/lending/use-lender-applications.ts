"use client";

import { useApiQuery } from "@/hooks/use-api";
import { lenderKeys } from "@/hooks/lending/keys";
import type {
  ApplicationStatusCounts,
  LoanApplication,
  LoanApplicationStatus,
  PageResponse,
} from "@/types/lending";

interface Params {
  status?: LoanApplicationStatus;
  page: number;
  size: number;
}

export const useLenderApplications = ({ status, page, size }: Params) => {
  const params = { page, size, ...(status ? { status } : {}) };
  return useApiQuery<PageResponse<LoanApplication>>("/lender/applications", {
    params,
    queryKey: lenderKeys.applications(params),
    placeholderData: (previous) => previous,
  });
};

export const useApplicationCounts = () =>
  useApiQuery<ApplicationStatusCounts>("/lender/applications/counts", {
    queryKey: lenderKeys.applicationCounts(),
  });
