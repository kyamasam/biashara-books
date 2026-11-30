"use client";

import { Button, Form, Input, InputNumber, Modal, Space } from "antd";
import { useState } from "react";
import {
  useApproveApplication,
  useDenyApplication,
  useRequestModification,
} from "@/hooks/lending/use-application-decision";
import type { ApprovePayload, DecisionReasonPayload, LoanApplication } from "@/types/lending";

type Kind = "approve" | "deny" | "modify";

const kesParser = (v?: string) => Number((v ?? "").replace(/[^\d.]/g, ""));
const kesFormatter = (v?: number | string) => (v == null || v === "" ? "" : `KES ${Number(v).toLocaleString("en-KE")}`);

/** Approve / Deny / Request changes buttons with their modal forms. Only shown for open applications. */
export function DecisionActions({ application }: { application: LoanApplication }) {
  const [open, setOpen] = useState<Kind | null>(null);
  const [approveForm] = Form.useForm<ApprovePayload>();
  const [reasonForm] = Form.useForm<DecisionReasonPayload>();

  const approve = useApproveApplication(application.id);
  const deny = useDenyApplication(application.id);
  const modify = useRequestModification(application.id);

  const close = () => {
    setOpen(null);
    approveForm.resetFields();
    reasonForm.resetFields();
  };

  const submitApprove = async () => {
    const values = await approveForm.validateFields();
    await approve.mutateAsync(values);
    close();
  };

  const submitReason = async () => {
    const values = await reasonForm.validateFields();
    await (open === "deny" ? deny : modify).mutateAsync(values);
    close();
  };

  const isOpen = application.status === "PENDING" || application.status === "MODIFICATION_REQUESTED";
  if (!isOpen) return null;

  return (
    <>
      <Space wrap>
        <Button type="primary" onClick={() => setOpen("approve")}>
          Approve
        </Button>
        <Button onClick={() => setOpen("modify")}>Request changes</Button>
        <Button danger onClick={() => setOpen("deny")}>
          Deny
        </Button>
      </Space>

      <Modal
        title={`Approve ${application.businessName ?? "application"}`}
        open={open === "approve"}
        onCancel={close}
        onOk={submitApprove}
        okText="Send offer"
        confirmLoading={approve.isPending}
        destroyOnClose
      >
        <Form
          form={approveForm}
          layout="vertical"
          preserve={false}
          initialValues={{
            offerAmount: application.amount,
            offerTenorMonths: application.tenorMonths,
            offerInterestRate: application.productInterestRate ?? undefined,
          }}
        >
          <Form.Item name="offerAmount" label="Offer amount" rules={[{ required: true, message: "Enter an amount" }]}>
            <InputNumber min={1} style={{ width: "100%" }} formatter={kesFormatter} parser={kesParser} />
          </Form.Item>
          <Space.Compact block>
            <Form.Item
              name="offerTenorMonths"
              label="Tenor (months)"
              style={{ flex: 1, marginRight: 12 }}
              rules={[{ required: true, message: "Enter a tenor" }]}
            >
              <InputNumber min={1} max={60} style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item
              name="offerInterestRate"
              label="Interest rate (% p.a.)"
              style={{ flex: 1 }}
              rules={[{ required: true, message: "Enter a rate" }]}
            >
              <InputNumber min={0} max={100} step={0.1} style={{ width: "100%" }} />
            </Form.Item>
          </Space.Compact>
          <Form.Item name="notes" label="Notes to the merchant">
            <Input.TextArea rows={3} placeholder="Optional" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={open === "deny" ? "Deny application" : "Request changes"}
        open={open === "deny" || open === "modify"}
        onCancel={close}
        onOk={submitReason}
        okText={open === "deny" ? "Deny" : "Send request"}
        okButtonProps={{ danger: open === "deny" }}
        confirmLoading={deny.isPending || modify.isPending}
        destroyOnClose
      >
        <Form form={reasonForm} layout="vertical" preserve={false}>
          <Form.Item
            name="reason"
            label={open === "deny" ? "Reason (shared with the merchant)" : "What should the merchant change?"}
            rules={[{ required: true, message: "A reason is required" }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="notes" label="Internal notes">
            <Input.TextArea rows={2} placeholder="Optional" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
