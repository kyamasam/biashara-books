"use client";

import { Button, Card, Col, Row, Statistic } from "antd";
import Link from "next/link";
import { useApplicationCounts } from "@/hooks/lending/use-lender-applications";

/** Application queue counts for the lender's overview page. */
export function LenderOverview() {
  const { data: counts, isLoading } = useApplicationCounts();
  const items = [
    { title: "Awaiting review", value: counts?.PENDING ?? 0 },
    { title: "Changes requested", value: counts?.MODIFICATION_REQUESTED ?? 0 },
    { title: "Offers out", value: counts?.APPROVED ?? 0 },
    { title: "Loans booked", value: counts?.ACCEPTED ?? 0 },
  ];
  return (
    <Card
      title="Application queue"
      extra={
        <Link href="/dashboard/applications">
          <Button type="primary">Review applications</Button>
        </Link>
      }
    >
      <Row gutter={[16, 16]}>
        {items.map((item) => (
          <Col xs={12} md={6} key={item.title}>
            <Statistic title={item.title} value={item.value} loading={isLoading} />
          </Col>
        ))}
      </Row>
    </Card>
  );
}
