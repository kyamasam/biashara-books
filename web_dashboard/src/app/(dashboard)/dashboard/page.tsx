"use client";

import { Card, Col, Descriptions, Row, Space, Typography } from "antd";
import { LenderOverview } from "@/components/lending/lender-overview";
import { useCurrentUser } from "@/hooks/auth/use-current-user";
import { formatUserType, getOrganisationName, getUserDisplayName } from "@/lib/utils";

const { Title, Text } = Typography;

export default function DashboardOverviewPage() {
  const { data: user, isLender } = useCurrentUser();
  const organisation = getOrganisationName(user);

  return (
    <Space direction="vertical" size={24} style={{ width: "100%" }}>
      <div>
        <Title level={3} style={{ margin: 0 }}>
          Welcome, {organisation || getUserDisplayName(user)}
        </Title>
        <Text type="secondary">
          {isLender
            ? "Review loan applications and assess business health."
            : "Track your business and request financing."}
        </Text>
      </div>

      {isLender && <LenderOverview />}

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Account">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Username">{getUserDisplayName(user)}</Descriptions.Item>
              <Descriptions.Item label="Phone">
                {user?.phoneNumber ? `${user.phoneCode ?? ""} ${user.phoneNumber}`.trim() : "Not set"}
              </Descriptions.Item>
              <Descriptions.Item label={isLender ? "Institution" : "Business"}>
                {organisation || "Not set"}
              </Descriptions.Item>
              <Descriptions.Item label="Account type">{formatUserType(user?.userType)}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </Space>
  );
}
