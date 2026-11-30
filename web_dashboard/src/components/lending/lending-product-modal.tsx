"use client";

import { Alert, Form, Input, InputNumber, Modal, Space, Switch } from "antd";
import { formatKes } from "@/components/lending/format";
import { useCreateLendingProduct, useUpdateLendingProduct } from "@/hooks/lending/use-lending-products";
import type { LendingProduct, LendingProductPayload } from "@/types/lending";

const kesParser = (v?: string) => Number((v ?? "").replace(/[^\d.]/g, ""));
const kesFormatter = (v?: number | string) => (v == null || v === "" ? "" : `KES ${Number(v).toLocaleString("en-KE")}`);

/** Same simple-interest formula the backend uses when an offer becomes a loan. */
const monthlyRepayment = (amount: number, rate: number, tenor: number) =>
  (amount + (amount * rate * tenor) / 1200) / tenor;

interface Props {
  open: boolean;
  product: LendingProduct | null;
  onClose: () => void;
}

/** Create or edit a lending product: rate, amount range, tenor range and minimum health score. */
export function LendingProductModal({ open, product, onClose }: Props) {
  const [form] = Form.useForm<LendingProductPayload>();
  const create = useCreateLendingProduct();
  const update = useUpdateLendingProduct();

  const rate = Form.useWatch("interestRate", form);
  const minAmount = Form.useWatch("minAmount", form);
  const maxAmount = Form.useWatch("maxAmount", form);
  const maxTenor = Form.useWatch("maxTenorMonths", form);

  const submit = async () => {
    const values = await form.validateFields();
    if (product) {
      await update.mutateAsync({ ...values, id: product.id });
    } else {
      await create.mutateAsync(values);
    }
    onClose();
  };

  const sampleAmount = maxAmount || minAmount;
  const canPreview = rate != null && !!sampleAmount && !!maxTenor;

  return (
    <Modal
      title={product ? `Edit ${product.name}` : "New lending product"}
      open={open}
      onCancel={onClose}
      onOk={submit}
      okText={product ? "Save changes" : "Create product"}
      confirmLoading={create.isPending || update.isPending}
      destroyOnClose
      width={560}
    >
      <Form
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={
          product
            ? {
                name: product.name,
                description: product.description ?? undefined,
                interestRate: product.interestRate,
                minAmount: product.minAmount,
                maxAmount: product.maxAmount,
                minTenorMonths: product.minTenorMonths,
                maxTenorMonths: product.maxTenorMonths,
                minHealthScore: product.minHealthScore,
                isActive: product.isActive,
              }
            : { minTenorMonths: 1, maxTenorMonths: 12, minHealthScore: 0, isActive: true }
        }
      >
        <Form.Item name="name" label="Product name" rules={[{ required: true, whitespace: true, message: "Enter a name" }, { max: 100 }]}>
          <Input placeholder="e.g. Biashara Working Capital" />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={2} placeholder="Optional — shown to merchants" />
        </Form.Item>
        <Form.Item
          name="interestRate"
          label="Interest rate (% p.a.)"
          rules={[{ required: true, message: "Enter a rate" }]}
          extra="Simple interest, charged on the principal over the loan's tenor."
        >
          <InputNumber min={0} max={100} step={0.1} precision={2} style={{ width: "100%" }} />
        </Form.Item>
        <Space.Compact block>
          <Form.Item
            name="minAmount"
            label="Minimum amount"
            style={{ flex: 1, marginRight: 12 }}
            rules={[{ required: true, message: "Enter an amount" }]}
          >
            <InputNumber min={1} style={{ width: "100%" }} formatter={kesFormatter} parser={kesParser} />
          </Form.Item>
          <Form.Item
            name="maxAmount"
            label="Maximum amount"
            style={{ flex: 1 }}
            dependencies={["minAmount"]}
            rules={[
              { required: true, message: "Enter an amount" },
              ({ getFieldValue }) => ({
                validator: (_, v) =>
                  v == null || getFieldValue("minAmount") == null || v >= getFieldValue("minAmount")
                    ? Promise.resolve()
                    : Promise.reject(new Error("Must be at least the minimum")),
              }),
            ]}
          >
            <InputNumber min={1} style={{ width: "100%" }} formatter={kesFormatter} parser={kesParser} />
          </Form.Item>
        </Space.Compact>
        <Space.Compact block>
          <Form.Item
            name="minTenorMonths"
            label="Min tenor (months)"
            style={{ flex: 1, marginRight: 12 }}
            rules={[{ required: true, message: "Enter a tenor" }]}
          >
            <InputNumber min={1} max={120} precision={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            name="maxTenorMonths"
            label="Max tenor (months)"
            style={{ flex: 1 }}
            dependencies={["minTenorMonths"]}
            rules={[
              { required: true, message: "Enter a tenor" },
              ({ getFieldValue }) => ({
                validator: (_, v) =>
                  v == null || getFieldValue("minTenorMonths") == null || v >= getFieldValue("minTenorMonths")
                    ? Promise.resolve()
                    : Promise.reject(new Error("Must be at least the minimum")),
              }),
            ]}
          >
            <InputNumber min={1} max={120} precision={0} style={{ width: "100%" }} />
          </Form.Item>
        </Space.Compact>
        <Space.Compact block>
          <Form.Item
            name="minHealthScore"
            label="Min business health score"
            style={{ flex: 1, marginRight: 12 }}
            tooltip="Merchants below this score are not eligible (0–100)."
          >
            <InputNumber min={0} max={100} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="isActive" label="Visible to merchants" valuePropName="checked" style={{ flex: 1 }}>
            <Switch />
          </Form.Item>
        </Space.Compact>

        {canPreview && (
          <Alert
            type="info"
            showIcon
            message={`A ${formatKes(sampleAmount)} loan over ${maxTenor} months at ${rate}% repays ${formatKes(
              monthlyRepayment(sampleAmount, rate, maxTenor),
            )} per month (${formatKes(monthlyRepayment(sampleAmount, rate, maxTenor) * maxTenor)} total).`}
          />
        )}
      </Form>
    </Modal>
  );
}
