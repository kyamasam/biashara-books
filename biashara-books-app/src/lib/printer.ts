import * as Print from 'expo-print';

import { SunmiPrinter } from '../../modules/sunmi-printer';
import { toPrintLines, toReceiptHtml, type Receipt } from './receipt';

/** Prints on the built-in Sunmi printer when present, otherwise via the system print dialog. */
export async function printReceipt(receipt: Receipt) {
  if (SunmiPrinter && (await SunmiPrinter.isAvailable())) {
    await SunmiPrinter.printReceipt(toPrintLines(receipt));
    return;
  }

  await Print.printAsync({ html: toReceiptHtml(receipt) });
}
