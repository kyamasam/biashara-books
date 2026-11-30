import { useApiMutation } from "@/hooks/use-api";
import type { Sale, SalesRequest } from "@/types/sales";

/** Errors are shown inline in the payment dialog, so toasts are silenced. */
export const useCreateSale = () =>
  useApiMutation<Sale, SalesRequest>({
    method: "POST",
    url: "/sales",
    silent: true,
  });
