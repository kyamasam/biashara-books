"use client";

import { Card, Segmented, Space, Typography } from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BaseTable } from "@/components/base-table";
import { formatDate, formatKes } from "@/components/lending/format";
import { ScoreBadge, StatusTag } from "@/components/lending/status-tag";
import { useApplicationCounts, useLenderApplications } from "@/hooks/lending/use-lender-applications";
import type { LoanApplication, LoanApplicationStatus } from "@/types/lending";

const { Title, Text } = Typography;

type Filter = LoanApplicationStatus | "ALL";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "MODIFICATION_REQUESTED", label: "Changes requested" },
  { value: "APPROVED", label: "Approved" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "DENIED", label: "Denied" },
  { value: "ALL", label: "All" },
];

export default function LoanApplicationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const { data: counts } = useApplicationCounts();
  const { data, isLoading, isFetching } = useLenderApplications({
    status: filter === "ALL" ? undefined : filter,
    page,
    size,
  });

  const total = counts ? Object.values(counts).reduce((a, b) => a + (b ?? 0), 0) : undefined;

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <div>
        <Title level={3} style={{ margin: 0 }}>
          Loan applications
        </Title>
        <Text type="secondary">Businesses that have applied to your institution and shared their books.</Text>
      </div>

      <Card styles={{ body: { padding: 0 } }}>
        <div style={{ padding: 16, overflowX: "auto" }}>
          <Segmented<Filter>
            value={filter}
            onChange={(v) => {
              setFilter(v);
              setPage(1);
            }}
            options={FILTERS.map((f) => {
              const count = f.value === "ALL" ? total : counts?.[f.value];
              return { value: f.value, label: count != null ? `${f.label} (${count})` : f.label };
            })}
          />
        </div>
        <BaseTable<LoanApplication>
          rowKey="id"
          scroll={{ x: 960 }}
          loading={isLoading || isFetching}
          dataSource={data?.content}
          onRow={(record) => ({
            onClick: () => router.push(`/dashboard/applications/${record.id}`),
            style: { cursor: "pointer" },
          })}
          pagination={{
            current: page,
            pageSize: size,
            total: data?.totalElements,
            onChange: (p, s) => {
              setPage(s !== size ? 1 : p);
              setSize(s);
            },
          }}
          columns={[
            {
              title: "Business",
              key: "business",
              render: (_, r) => (
                <Space direction="vertical" size={0}>
                  <strong>{r.businessName}</strong>
                  <Text type="secondary">
                    {r.applicantName} · {r.applicantPhone}
                  </Text>
                </Space>
              ),
            },
            { title: "Product", dataIndex: "productName" },
            { title: "Amount", dataIndex: "amount", align: "right", render: formatKes },
            { title: "Tenor", dataIndex: "tenorMonths", render: (v: number) => `${v} mo` },
            { title: "Purpose", dataIndex: "purpose", ellipsis: true },
            { title: "Score", dataIndex: "scoreAtApplication", render: (v: number | null) => <ScoreBadge score={v} /> },
            { title: "Loan limit", dataIndex: "loanLimitAtApplication", align: "right", render: formatKes },
            { title: "Status", dataIndex: "status", render: (v: LoanApplicationStatus) => <StatusTag status={v} /> },
            { title: "Applied", dataIndex: "createdAt", render: (v) => formatDate(v) },
          ]}
        />
      </Card>
    </Space>
  );
}
