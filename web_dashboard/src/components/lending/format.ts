import { format, parseISO } from "date-fns";
import type { LoanApplicationStatus } from "@/types/lending";

const kes = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-KE", { notation: "compact", maximumFractionDigits: 1 });

export const formatKes = (value?: number | null) => (value == null ? "—" : kes.format(value));
export const formatCompact = (value?: number | null) => (value == null ? "—" : compact.format(value));
export const formatDate = (value?: string | null, pattern = "d MMM yyyy") =>
  value ? format(parseISO(value), pattern) : "—";
export const formatMonth = (yyyyMm: string) => format(parseISO(`${yyyyMm}-01`), "MMM yy");

export const STATUS_META: Record<LoanApplicationStatus, { label: string; color: string }> = {
  PENDING: { label: "Pending", color: "processing" },
  MODIFICATION_REQUESTED: { label: "Changes requested", color: "warning" },
  APPROVED: { label: "Approved", color: "success" },
  ACCEPTED: { label: "Accepted", color: "green" },
  DENIED: { label: "Denied", color: "error" },
  DECLINED: { label: "Declined by merchant", color: "default" },
  WITHDRAWN: { label: "Withdrawn", color: "default" },
};

export type ScoreBand = { label: string; color: string };

/** Score bands shown with a label, never colour alone. */
export const scoreBand = (score?: number | null): ScoreBand => {
  const s = score ?? 0;
  if (s >= 75) return { label: "Excellent", color: "#1baf7a" };
  if (s >= 55) return { label: "Good", color: "#2a78d6" };
  if (s >= 35) return { label: "Fair", color: "#eda100" };
  return { label: "Poor", color: "#e34948" };
};
