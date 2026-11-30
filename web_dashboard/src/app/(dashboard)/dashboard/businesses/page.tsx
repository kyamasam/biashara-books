"use client";

import { Card, Space, Typography } from "antd";
import { useRouter } from "next/navigation";
import { BaseTable } from "@/components/base-table";
import { formatDate, formatKes } from "@/components/lending/format";
import { ScoreBadge, StatusTag } from "@/components/lending/status-tag";
import { useLenderBusinesses } from "@/hooks/lending/use-lender-businesses";
import type { LenderBusinessSummary, LoanApplicationStatus } from "@/types/lending";

const { Title, Text } = Typography;

export default function LenderBusinessesPage() {
  const router = useRouter();
  const { data, isLoading } = useLenderBusinesses();

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <div>
        <Title level={3} style={{ margin: 0 }}>
          Businesses
        </Title>
        <Text type="secondary">Every business that has shared its books with you, with its current score.</Text>
      </div>
      <Card styles={{ body: { padding: 0 } }}>
        <BaseTable<LenderBusinessSummary>
          rowKey="businessId"
          scroll={{ x: 860 }}
          loading={isLoading}
          dataSource={data}
          onRow={(record) => ({
            onClick: () => router.push(`/dashboard/businesses/${record.businessId}`),
            style: { cursor: "pointer" },
          })}
          columns={[
            {
              title: "Business",
              key: "business",
              render: (_, r) => (
                <Space direction="vertical" size={0}>
                  <strong>{r.businessName}</strong>
                  <Text type="secondary">
                    {r.ownerName} · {r.ownerPhone}
                  </Text>
                </Space>
              ),
            },
            {
              title: "Current score",
              dataIndex: "score",
              sorter: (a, b) => a.score - b.score,
              render: (v: number) => <ScoreBadge score={v} />,
            },
            {
              title: "Loan limit",
              dataIndex: "loanLimit",
              align: "right",
              sorter: (a, b) => a.loanLimit - b.loanLimit,
              render: formatKes,
            },
            { title: "Applications", dataIndex: "applicationsCount", align: "right" },
            { title: "Latest request", dataIndex: "latestAmount", align: "right", render: formatKes },
            { title: "Latest status", dataIndex: "latestStatus", render: (v: LoanApplicationStatus) => <StatusTag status={v} /> },
            { title: "Last applied", dataIndex: "lastAppliedAt", render: (v) => formatDate(v) },
          ]}
        />
      </Card>
    </Space>
  );
}
