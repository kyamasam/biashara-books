"use client";

import { Breadcrumb, Space, Typography } from "antd";
import Link from "next/link";
import { use } from "react";
import { BusinessInsight } from "@/components/lending/business-insight";
import { useBusinessOverview } from "@/hooks/lending/use-business-insight";

const { Title } = Typography;

export default function LenderBusinessDetailPage({ params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = use(params);
  const { data } = useBusinessOverview(businessId);

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Breadcrumb
        items={[{ title: <Link href="/dashboard/businesses">Businesses</Link> }, { title: data?.businessName ?? "Business" }]}
      />
      <Title level={3} style={{ margin: 0 }}>
        {data?.businessName ?? "Business"}
      </Title>
      <BusinessInsight businessId={businessId} />
    </Space>
  );
}
