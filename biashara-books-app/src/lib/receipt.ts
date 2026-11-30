import type { PrintLine } from '../../modules/sunmi-printer';
import type { CheckoutItem } from '@/store/sale-store';

export type Receipt = {
  businessName: string;
  paidVia: string;
  ref: string;
  date: Date;
  items: CheckoutItem[];
  subtotal: number;
  tax: number;
  total: number;
};

const DIVIDER = '-'.repeat(32);

export function formatKes(amount: number) {
  return `KES ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function formatDate(date: Date) {
  return date.toLocaleString('en-KE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function shortRef(id: string) {
  return id.replace(/-/g, '').slice(0, 8).toUpperCase();
}

/** Line commands for a 58mm Sunmi thermal printer (~32 chars per line). */
export function toPrintLines(receipt: Receipt): PrintLine[] {
  return [
    { type: 'text', text: receipt.businessName, align: 'center', bold: true, size: 30 },
    { type: 'text', text: `Paid via ${receipt.paidVia}`, align: 'center' },
    { type: 'text', text: formatDate(receipt.date), align: 'center' },
    { type: 'text', text: DIVIDER },
    ...receipt.items.flatMap<PrintLine>((item) => [
      { type: 'text', text: item.name, bold: true },
      {
        type: 'row',
        left: `${item.quantity} x ${formatKes(item.unitPrice)}`,
        right: formatKes(item.lineTotal),
      },
    ]),
    { type: 'text', text: DIVIDER },
    { type: 'row', left: 'Subtotal', right: formatKes(receipt.subtotal) },
    { type: 'row', left: 'Tax', right: formatKes(receipt.tax) },
    { type: 'row', left: 'TOTAL', right: formatKes(receipt.total), bold: true, size: 28 },
    { type: 'text', text: DIVIDER },
    { type: 'row', left: 'Ref', right: `#${receipt.ref}` },
    { type: 'feed' },
    { type: 'text', text: 'Thank you for your business!', align: 'center' },
    { type: 'text', text: 'Powered by Biashara Books', align: 'center', size: 20 },
  ];
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function htmlRow(left: string, right: string, className = '') {
  return `<tr class="${className}"><td>${escapeHtml(left)}</td><td class="r">${escapeHtml(right)}</td></tr>`;
}

/** Narrow receipt for the system print dialog (non-Sunmi devices). */
export function toReceiptHtml(receipt: Receipt) {
  const items = receipt.items
    .map(
      (item) =>
        `<tr><td colspan="2" class="b">${escapeHtml(item.name)}</td></tr>` +
        htmlRow(`${item.quantity} x ${formatKes(item.unitPrice)}`, formatKes(item.lineTotal)),
    )
    .join('');

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page { size: 58mm auto; margin: 4mm; }
  body { font-family: monospace; font-size: 11px; width: 50mm; margin: 0 auto; color: #000; }
  h1 { font-size: 14px; text-align: center; margin: 0 0 4px; }
  .c { text-align: center; margin: 2px 0; }
  .b { font-weight: bold; }
  .r { text-align: right; white-space: nowrap; }
  hr { border: 0; border-top: 1px dashed #000; margin: 6px 0; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 1px 0; vertical-align: top; }
  .total td { font-weight: bold; font-size: 13px; }
</style>
</head>
<body>
  <h1>${escapeHtml(receipt.businessName)}</h1>
  <p class="c">Paid via ${escapeHtml(receipt.paidVia)}</p>
  <p class="c">${escapeHtml(formatDate(receipt.date))}</p>
  <hr />
  <table>${items}</table>
  <hr />
  <table>
    ${htmlRow('Subtotal', formatKes(receipt.subtotal))}
    ${htmlRow('Tax', formatKes(receipt.tax))}
    ${htmlRow('TOTAL', formatKes(receipt.total), 'total')}
  </table>
  <hr />
  <table>${htmlRow('Ref', `#${receipt.ref}`)}</table>
  <p class="c">Thank you for your business!</p>
</body>
</html>`;
}
