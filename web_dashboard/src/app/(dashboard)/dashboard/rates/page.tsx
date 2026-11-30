"use client";

import { Button, Card, Col, Empty, Result, Row, Space, Statistic, Switch, Tag, Typography } from "antd";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { BaseTable } from "@/components/base-table";
import { formatDate, formatKes } from "@/components/lending/format";
import { LendingProductModal } from "@/components/lending/lending-product-modal";
import { useCurrentUser } from "@/hooks/auth/use-current-user";
import { useLendingProducts, useToggleLendingProduct } from "@/hooks/lending/use-lending-products";
import type { LendingProduct } from "@/types/lending";

const { Title, Text } = Typography;

const formatRate = (v?: number | null) => (v == null ? "—" : `${Number(v).toFixed(2)}%`);

export default function LendingRatesPage() {
  const { data: user, isLender, isLoading: userLoading } = useCurrentUser();
  const { data: products, isLoading } = useLendingProducts();
  const toggle = useToggleLendingProduct();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LendingProduct | null>(null);

  if (!userLoading && !isLender) {
    return <Result status="403" title="Lenders only" subTitle="Only financial institutions can set lending rates." />;
  }

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (product: LendingProduct) => {
    setEditing(product);
    setModalOpen(true);
  };

  const active = (products ?? []).filter((p) => p.isActive);
  const rates = active.map((p) => Number(p.interestRate));

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row justify="space-between" align="middle" gutter={[12, 12]}>
        <Col>
          <Title level={3} style={{ margin: 0 }}>
            Lending rates
          </Title>
          <Text type="secondary">
            Set the rates and terms {user?.financialInstitution?.name ?? "your institution"} offers to merchants. Active
            products are shown to merchants, cheapest rate first.
          </Text>
        </Col>
        <Col>
          <Button type="primary" icon={<Plus size={16} />} onClick={openCreate}>
            Add product
          </Button>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Active products" value={active.length} suffix={`/ ${products?.length ?? 0}`} loading={isLoading} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Lowest active rate"
              value={rates.length ? formatRate(Math.min(...rates)) : "—"}
              loading={isLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Highest active rate"
              value={rates.length ? formatRate(Math.max(...rates)) : "—"}
              loading={isLoading}
            />
          </Card>
        </Col>
      </Row>

      <Card styles={{ body: { padding: 0 } }}>
        <BaseTable<LendingProduct>
          rowKey="id"
          scroll={{ x: 960 }}
          loading={isLoading}
          dataSource={products}
          pagination={false}
          locale={{
            emptyText: (
              <Empty description="No lending products yet">
                <Button type="primary" onClick={openCreate}>
                  Add your first product
                </Button>
              </Empty>
            ),
          }}
          columns={[
            {
              title: "Product",
              key: "product",
              render: (_, r) => (
                <Space direction="vertical" size={0}>
                  <strong>{r.name}</strong>
                  {r.description && <Text type="secondary">{r.description}</Text>}
                </Space>
              ),
            },
            {
              title: "Rate (p.a.)",
              dataIndex: "interestRate",
              align: "right",
              sorter: (a, b) => a.interestRate - b.interestRate,
              render: (v: number) => <Tag color="blue">{formatRate(v)}</Tag>,
            },
            {
              title: "Amount",
              key: "amount",
              render: (_, r) => `${formatKes(r.minAmount)} – ${formatKes(r.maxAmount)}`,
            },
            {
              title: "Tenor",
              key: "tenor",
              render: (_, r) => `${r.minTenorMonths}–${r.maxTenorMonths} mo`,
            },
            { title: "Min score", dataIndex: "minHealthScore", align: "right", render: (v: number) => Number(v) },
            { title: "Updated", dataIndex: "updatedAt", render: (v) => formatDate(v) },
            {
              title: "Active",
              dataIndex: "isActive",
              render: (v: boolean, r) => (
                <Switch
                  checked={v}
                  loading={toggle.isPending && toggle.variables?.id === r.id}
                  onChange={(checked) => toggle.mutate({ id: r.id, isActive: checked })}
                />
              ),
            },
            {
              title: "",
              key: "actions",
              align: "right",
              render: (_, r) => (
                <Button type="text" icon={<Pencil size={16} />} onClick={() => openEdit(r)}>
                  Edit
                </Button>
              ),
            },
          ]}
        />
      </Card>

      <LendingProductModal open={modalOpen} product={editing} onClose={() => setModalOpen(false)} />
    </Space>
  );
}
