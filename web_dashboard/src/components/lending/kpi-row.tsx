"use client";

import { Card, Col, Row, Statistic } from "antd";
import { formatKes } from "@/components/lending/format";
import type { BusinessOverview } from "@/types/lending";

export function KpiRow({ overview, loading }: { overview?: BusinessOverview; loading?: boolean }) {
  const months = overview?.score.periodMonths ?? 12;
  const items = [
    { title: `Sales (${months} mo)`, value: overview?.score.salesTotal },
    { title: `Expenses (${months} mo)`, value: overview?.score.expenses },
    { title: `Profit (${months} mo)`, value: overview?.profit },
    { title: "Existing debt", value: overview?.existingDebt, hint: overview && `${formatKes(overview.monthlyRepayments)} / month` },
  ];
  return (
    <Row gutter={[16, 16]}>
      {items.map((item) => (
        <Col xs={12} lg={6} key={item.title}>
          <Card loading={loading} size="small">
            <Statistic title={item.title} value={formatKes(item.value)} />
            {item.hint && <div style={{ opacity: 0.6, fontSize: 12, marginTop: 4 }}>{item.hint}</div>}
          </Card>
        </Col>
      ))}
    </Row>
  );
}
