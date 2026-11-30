"use client";

import { Card, Col, Progress, Row, Space, Statistic, Typography } from "antd";
import { formatKes, scoreBand } from "@/components/lending/format";
import type { BusinessScore } from "@/types/lending";

const { Text } = Typography;

const COMPONENTS: { key: keyof BusinessScore["breakdown"]; label: string; max: number }[] = [
  { key: "sales", label: "Sales volume", max: 35 },
  { key: "transactions", label: "M-PESA activity", max: 25 },
  { key: "expenses", label: "Expense control", max: 25 },
  { key: "loans", label: "Debt burden", max: 15 },
];

interface Props {
  score?: BusinessScore;
  scoreAtApplication?: number | null;
  loading?: boolean;
}

export function ScoreCard({ score, scoreAtApplication, loading }: Props) {
  const band = scoreBand(score?.score);
  const delta = score && scoreAtApplication != null ? score.score - scoreAtApplication : null;

  return (
    <Card title="Biashara score" loading={loading} style={{ height: "100%" }}>
      {score && (
        <Row gutter={[24, 16]} align="middle">
          <Col xs={24} sm={10} style={{ textAlign: "center" }}>
            <Progress
              type="dashboard"
              percent={score.score}
              strokeColor={band.color}
              size={160}
              format={(p) => (
                <Space direction="vertical" size={0}>
                  <span style={{ fontSize: 34, fontWeight: 600 }}>{Math.round(p ?? 0)}</span>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {band.label} · out of 100
                  </Text>
                </Space>
              )}
            />
            {delta != null && (
              <div>
                <Text type="secondary">
                  At application: {Math.round(scoreAtApplication!)} ({delta >= 0 ? "+" : ""}
                  {delta.toFixed(1)} since)
                </Text>
              </div>
            )}
          </Col>
          <Col xs={24} sm={14}>
            <Statistic title={`Suggested loan limit (${score.periodMonths}-month basis)`} value={formatKes(score.loanLimit)} />
            <Space direction="vertical" style={{ width: "100%", marginTop: 16 }} size={8}>
              {COMPONENTS.map((c) => (
                <div key={c.key}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <Text>{c.label}</Text>
                    <Text type="secondary">
                      {score.breakdown[c.key].toFixed(1)} / {c.max}
                    </Text>
                  </div>
                  <Progress
                    percent={(score.breakdown[c.key] / c.max) * 100}
                    showInfo={false}
                    size="small"
                    strokeColor="#2a78d6"
                  />
                </div>
              ))}
            </Space>
          </Col>
        </Row>
      )}
    </Card>
  );
}
