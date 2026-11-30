"use client";

import { Avatar, Card, Space, Table, Tabs, Tag, Typography } from "antd";
import { useState } from "react";
import { BaseTable } from "@/components/base-table";
import { formatDate, formatKes } from "@/components/lending/format";
import {
  useBusinessExpenses,
  useBusinessLoans,
  useBusinessTransactions,
} from "@/hooks/lending/use-business-insight";
import type { BusinessExpense, BusinessTransaction, ExistingLoan } from "@/types/lending";

const { Text } = Typography;

const humanise = (v?: string | null) => (v ? v.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()) : "—");

function TransactionsTable({ businessId }: { businessId: string }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const { data, isLoading, isFetching } = useBusinessTransactions(businessId, page, size);

  return (
    <BaseTable<BusinessTransaction>
      rowKey="id"
      size="small"
      scroll={{ x: 800 }}
      loading={isLoading || isFetching}
      dataSource={data?.content}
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
        { title: "Date", dataIndex: "createdAt", render: (v) => formatDate(v, "d MMM yyyy, HH:mm") },
        {
          title: "Type",
          dataIndex: "transactionType",
          render: (v: BusinessTransaction["transactionType"]) =>
            v === "credit" ? <Tag color="green">Money in</Tag> : <Tag color="volcano">Money out</Tag>,
        },
        {
          title: "Purpose",
          key: "purpose",
          render: (_, r) => (
            <Space direction="vertical" size={0}>
              <span>{humanise(r.transactionPurpose)}</span>
              {r.transactionPurposeDetail && <Text type="secondary">{r.transactionPurposeDetail}</Text>}
            </Space>
          ),
        },
        {
          title: "Counterparty",
          key: "party",
          render: (_, r) => (r.transactionType === "credit" ? r.senderName : r.receiverName) ?? "—",
        },
        { title: "Method", dataIndex: "transactionMethod", render: humanise },
        { title: "Code", dataIndex: "confirmationCode", render: (v) => v ?? "—" },
        {
          title: "Amount",
          dataIndex: "transactionAmount",
          align: "right",
          render: (v: number, r) => (
            <Text type={r.transactionType === "credit" ? "success" : undefined}>
              {r.transactionType === "credit" ? "+" : "−"}
              {formatKes(v)}
            </Text>
          ),
        },
        {
          title: "Status",
          dataIndex: "transactionStatus",
          render: (v: string) => <Tag color={v === "success" ? "success" : v === "failed" ? "error" : "default"}>{humanise(v)}</Tag>,
        },
      ]}
    />
  );
}

function ExpensesTable({ businessId }: { businessId: string }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const { data, isLoading, isFetching } = useBusinessExpenses(businessId, page, size);

  return (
    <BaseTable<BusinessExpense>
      rowKey="id"
      size="small"
      scroll={{ x: 600 }}
      loading={isLoading || isFetching}
      dataSource={data?.content}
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
        { title: "Date", dataIndex: "createdAt", render: (v) => formatDate(v) },
        { title: "Category", key: "type", render: (_, r) => r.otherName || r.expenseType || "—" },
        { title: "Paid via", dataIndex: "paymentMethod", render: (v) => (v === "mpesa" ? "M-PESA" : humanise(v)) },
        { title: "Status", dataIndex: "status", render: (v: string) => <Tag>{humanise(v)}</Tag> },
        { title: "Amount", dataIndex: "amount", align: "right", render: formatKes },
      ]}
    />
  );
}

function LoansTable({ businessId }: { businessId: string }) {
  const { data, isLoading } = useBusinessLoans(businessId);

  return (
    <Table<ExistingLoan>
      rowKey="id"
      size="small"
      scroll={{ x: 640 }}
      loading={isLoading}
      dataSource={data?.loans}
      pagination={false}
      columns={[
        {
          title: "Lender",
          key: "lender",
          render: (_, r) => (
            <Space>
              <Avatar size="small" src={r.institutionLogoUrl || undefined}>
                {r.institutionName.charAt(0)}
              </Avatar>
              <span>{r.institutionName}</span>
            </Space>
          ),
        },
        { title: "Type", dataIndex: "institutionType", render: humanise },
        {
          title: "Source",
          dataIndex: "source",
          render: (v: ExistingLoan["source"]) =>
            v === "SYSTEM" ? <Tag color="blue">Via Biashara Books</Tag> : <Tag>Declared by merchant</Tag>,
        },
        { title: "Balance", dataIndex: "loanBalance", align: "right", render: formatKes },
        { title: "Monthly repayment", dataIndex: "monthlyRepaymentAmount", align: "right", render: formatKes },
        { title: "Ends", dataIndex: "endDate", render: (v) => formatDate(v) },
      ]}
      summary={() =>
        data && data.loans.length > 0 ? (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0} colSpan={3}>
              <strong>Total</strong>
            </Table.Summary.Cell>
            <Table.Summary.Cell index={1} align="right">
              <strong>{formatKes(data.totalBalance)}</strong>
            </Table.Summary.Cell>
            <Table.Summary.Cell index={2} align="right">
              <strong>{formatKes(data.totalMonthlyRepayment)}</strong>
            </Table.Summary.Cell>
            <Table.Summary.Cell index={3} />
          </Table.Summary.Row>
        ) : null
      }
    />
  );
}

export function BusinessTabs({ businessId }: { businessId: string }) {
  return (
    <Card styles={{ body: { paddingTop: 4 } }}>
      <Tabs
        items={[
          { key: "transactions", label: "Transactions", children: <TransactionsTable businessId={businessId} /> },
          { key: "expenses", label: "Expenses", children: <ExpensesTable businessId={businessId} /> },
          { key: "loans", label: "Existing loans", children: <LoansTable businessId={businessId} /> },
        ]}
      />
    </Card>
  );
}
