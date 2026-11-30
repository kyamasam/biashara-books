"use client";

import { Card, Col, Empty, Row, Segmented, Table, theme } from "antd";
import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompact, formatKes, formatMonth } from "@/components/lending/format";
import { useTheme } from "@/context/ThemeContext";
import type { MonthlyPerformancePoint } from "@/types/lending";

/** Validated categorical slots 1–3 (blue, orange, aqua), stepped per mode. */
const SERIES = {
  light: { sales: "#2a78d6", expenses: "#eb6834", profit: "#1baf7a" },
  dark: { sales: "#3987e5", expenses: "#d95926", profit: "#199e70" },
};

interface Props {
  data?: MonthlyPerformancePoint[];
  loading?: boolean;
}

export function PerformanceCharts({ data, loading }: Props) {
  const { mode } = useTheme();
  const { token } = theme.useToken();
  const [view, setView] = useState<"chart" | "table">("chart");
  const colors = SERIES[mode];
  const rows = (data ?? []).map((p) => ({ ...p, label: formatMonth(p.month) }));

  const axis = { stroke: token.colorTextTertiary, fontSize: 12 };
  const tooltipStyle = {
    background: token.colorBgElevated,
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: 8,
    color: token.colorText,
  };

  const toggle = (
    <Segmented
      size="small"
      value={view}
      onChange={(v) => setView(v as "chart" | "table")}
      options={[
        { label: "Chart", value: "chart" },
        { label: "Table", value: "table" },
      ]}
    />
  );

  if (!loading && rows.length === 0) {
    return (
      <Card title="Business performance (12 months)">
        <Empty description="No activity recorded yet" />
      </Card>
    );
  }

  if (view === "table") {
    return (
      <Card title="Business performance (12 months)" extra={toggle} loading={loading}>
        <Table
          size="small"
          rowKey="month"
          pagination={false}
          scroll={{ x: true }}
          dataSource={rows}
          columns={[
            { title: "Month", dataIndex: "label" },
            { title: "Sales", dataIndex: "sales", align: "right", render: formatKes },
            { title: "Expenses", dataIndex: "expenses", align: "right", render: formatKes },
            { title: "Profit", dataIndex: "profit", align: "right", render: formatKes },
            { title: "M-PESA volume", dataIndex: "transactions", align: "right", render: formatKes },
            { title: "Score", dataIndex: "score", align: "right", render: (v: number) => Math.round(v) },
          ]}
        />
      </Card>
    );
  }

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} xl={16}>
        <Card title="Sales, expenses & profit (12 months)" extra={toggle} loading={loading}>
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <ComposedChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2}>
                <CartesianGrid vertical={false} stroke={token.colorBorderSecondary} />
                <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={formatCompact} width={48} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => formatKes(Number(value))}
                  cursor={{ fill: token.colorFillTertiary }}
                />
                <Legend wrapperStyle={{ color: token.colorTextSecondary, fontSize: 12 }} />
                <Bar dataKey="sales" name="Sales" fill={colors.sales} radius={[4, 4, 0, 0]} maxBarSize={18} />
                <Bar dataKey="expenses" name="Expenses" fill={colors.expenses} radius={[4, 4, 0, 0]} maxBarSize={18} />
                <Line
                  dataKey="profit"
                  name="Profit"
                  type="monotone"
                  stroke={colors.profit}
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2, stroke: token.colorBgContainer }}
                  activeDot={{ r: 5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Col>
      <Col xs={24} xl={8}>
        <Card title="Monthly score" loading={loading}>
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <LineChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={token.colorBorderSecondary} />
                <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={axis} axisLine={false} tickLine={false} width={32} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [Math.round(Number(value)), "Score"]} />
                <Line
                  dataKey="score"
                  name="Score"
                  type="monotone"
                  stroke={colors.sales}
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2, stroke: token.colorBgContainer }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Col>
    </Row>
  );
}
