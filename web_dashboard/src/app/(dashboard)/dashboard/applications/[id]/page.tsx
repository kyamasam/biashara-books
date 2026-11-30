"use client";

import { Alert, Breadcrumb, Card, Col, Descriptions, Row, Space, Typography } from "antd";
import Link from "next/link";
import { use } from "react";
import { BusinessInsight } from "@/components/lending/business-insight";
import { DecisionActions } from "@/components/lending/decision-modals";
import { formatDate, formatKes } from "@/components/lending/format";
import { StatusTag } from "@/components/lending/status-tag";
import { useLenderApplication } from "@/hooks/lending/use-lender-application";
import { getErrorMessage } from "@/hooks/use-api";

const { Title, Text } = Typography;

export default function LoanApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: app, isLoading, error } = useLenderApplication(id);

  if (error) {
    return <Alert type="error" showIcon message="Could not load application" description={getErrorMessage(error)} />;
  }

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Breadcrumb
        items={[
          { title: <Link href="/dashboard/applications">Loan applications</Link> },
          { title: app?.businessName ?? "Application" },
        ]}
      />

      <Card loading={isLoading}>
        {app && (
          <Row gutter={[16, 16]} align="middle" justify="space-between">
            <Col xs={24} lg={14}>
              <Space direction="vertical" size={4}>
                <Space wrap align="center">
                  <Title level={3} style={{ margin: 0 }}>
                    {app.businessName}
                  </Title>
                  <StatusTag status={app.status} />
                </Space>
                <Text>
                  Requests <strong>{formatKes(app.amount)}</strong> over {app.tenorMonths} months
                  {app.purpose ? ` for ${app.purpose.toLowerCase()}` : ""} · {app.productName}
                </Text>
                <Text type="secondary">
                  Applied {formatDate(app.createdAt)} · records shared with consent on {formatDate(app.consentGivenAt)}
                </Text>
              </Space>
            </Col>
            <Col xs={24} lg="auto">
              <DecisionActions application={app} />
            </Col>
          </Row>
        )}
        {app && (app.offerAmount != null || app.decisionReason) && (
          <Descriptions size="small" column={{ xs: 1, md: 3 }} style={{ marginTop: 16 }} bordered>
            {app.offerAmount != null && (
              <>
                <Descriptions.Item label="Offer">{formatKes(app.offerAmount)}</Descriptions.Item>
                <Descriptions.Item label="Tenor">{app.offerTenorMonths} months</Descriptions.Item>
                <Descriptions.Item label="Rate">{app.offerInterestRate}% p.a.</Descriptions.Item>
              </>
            )}
            {app.decisionReason && (
              <Descriptions.Item label="Reason" span={3}>
                {app.decisionReason}
              </Descriptions.Item>
            )}
            {app.lenderNotes && (
              <Descriptions.Item label="Notes" span={3}>
                {app.lenderNotes}
              </Descriptions.Item>
            )}
            {app.decidedAt && <Descriptions.Item label="Decided">{formatDate(app.decidedAt)}</Descriptions.Item>}
          </Descriptions>
        )}
      </Card>

      {app && <BusinessInsight businessId={app.businessId} scoreAtApplication={app.scoreAtApplication} />}
    </Space>
  );
}
