"use client";

import { Alert, Card, Col, Descriptions, Row, Space } from "antd";
import { BusinessTabs } from "@/components/lending/business-tabs";
import { formatDate } from "@/components/lending/format";
import { KpiRow } from "@/components/lending/kpi-row";
import { PerformanceCharts } from "@/components/lending/performance-chart";
import { ScoreCard } from "@/components/lending/score-card";
import { getErrorMessage } from "@/hooks/use-api";
import { useBusinessOverview, useBusinessPerformance } from "@/hooks/lending/use-business-insight";

interface Props {
  businessId: string;
  scoreAtApplication?: number | null;
}

/** Everything a lender sees about an applicant business: KPIs, score, 12-month performance and records. */
export function BusinessInsight({ businessId, scoreAtApplication }: Props) {
  const overview = useBusinessOverview(businessId);
  const performance = useBusinessPerformance(businessId);

  if (overview.error) {
    return <Alert type="error" showIcon message="Could not load business records" description={getErrorMessage(overview.error)} />;
  }

  const o = overview.data;

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <KpiRow overview={o} loading={overview.isLoading} />

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <ScoreCard score={o?.score} scoreAtApplication={scoreAtApplication} loading={overview.isLoading} />
        </Col>
        <Col xs={24} xl={10}>
          <Card title="Business profile" loading={overview.isLoading} style={{ height: "100%" }}>
            {o && (
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Business">{o.businessName}</Descriptions.Item>
                <Descriptions.Item label="Industry">{o.industry ?? "—"}</Descriptions.Item>
                <Descriptions.Item label="Till / Paybill">{o.shortCode ?? "—"}</Descriptions.Item>
                <Descriptions.Item label="Owner">{o.ownerName ?? "—"}</Descriptions.Item>
                <Descriptions.Item label="Phone">{o.ownerPhone ?? "—"}</Descriptions.Item>
                <Descriptions.Item label="On Biashara Books since">{formatDate(o.memberSince)}</Descriptions.Item>
              </Descriptions>
            )}
          </Card>
        </Col>
      </Row>

      <PerformanceCharts data={performance.data} loading={performance.isLoading} />

      <BusinessTabs businessId={businessId} />
    </Space>
  );
}
