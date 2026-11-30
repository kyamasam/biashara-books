import { NativeModule, requireOptionalNativeModule } from 'expo';

import type { PrintLine } from './SunmiPrinter.types';

declare class SunmiPrinterModule extends NativeModule {
  isAvailable(): Promise<boolean>;
  printReceipt(lines: PrintLine[]): Promise<void>;
}

/** Null on iOS, web, Expo Go and any build without the native module. */
export default requireOptionalNativeModule<SunmiPrinterModule>('SunmiPrinter');
