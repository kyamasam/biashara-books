"use client";

import { useApiMutation } from "@/hooks/use-api";
import { LENDER_KEY } from "@/hooks/lending/keys";
import type { ApprovePayload, DecisionReasonPayload, LoanApplication } from "@/types/lending";

export const useApproveApplication = (id: string) =>
  useApiMutation<LoanApplication, ApprovePayload>({
    method: "POST",
    url: `/lender/applications/${id}/approve`,
    invalidateQueries: [LENDER_KEY],
  });

export const useDenyApplication = (id: string) =>
  useApiMutation<LoanApplication, DecisionReasonPayload>({
    method: "POST",
    url: `/lender/applications/${id}/deny`,
    invalidateQueries: [LENDER_KEY],
  });

export const useRequestModification = (id: string) =>
  useApiMutation<LoanApplication, DecisionReasonPayload>({
    method: "POST",
    url: `/lender/applications/${id}/request-modification`,
    invalidateQueries: [LENDER_KEY],
  });
