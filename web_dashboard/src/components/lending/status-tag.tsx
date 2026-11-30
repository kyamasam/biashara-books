"use client";

import { Tag } from "antd";
import { STATUS_META, scoreBand } from "@/components/lending/format";
import type { LoanApplicationStatus } from "@/types/lending";

export function StatusTag({ status }: { status: LoanApplicationStatus }) {
  const meta = STATUS_META[status];
  return <Tag color={meta.color}>{meta.label}</Tag>;
}

/** Score with its band label, so the band never relies on colour alone. */
export function ScoreBadge({ score }: { score?: number | null }) {
  if (score == null) return <span>—</span>;
  const band = scoreBand(score);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
      <span style={{ width: 8, height: 8, borderRadius: 999, background: band.color }} />
      <strong>{Math.round(score)}</strong>
      <span style={{ opacity: 0.65 }}>{band.label}</span>
    </span>
  );
}
