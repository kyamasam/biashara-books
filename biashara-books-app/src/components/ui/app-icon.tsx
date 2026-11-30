import type { ComponentProps, ComponentType } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpDown,
  ArrowUpRight,
  Bell,
  BookOpenText,
  Check,
  ChevronDown,
  ChevronRight,
  HandCoins,
  Home,
  ListChecks,
  LogOut,
  Package,
  QrCode,
  ReceiptText,
  RefreshCw,
  Send,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react-native';

type LucideIconComponent = ComponentType<ComponentProps<typeof Home>>;

const ICONS = {
  accounts: ReceiptText,
  apply: ArrowUpRight,
  'arrow-left': ArrowLeft,
  books: BookOpenText,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,
  close: X,
  home: Home,
  loans: HandCoins,
  logout: LogOut,
  makeSale: ShoppingCart,
  notifications: Bell,
  pay: Send,
  pos: ShoppingCart,
  products: Package,
  qr: QrCode,
  refresh: RefreshCw,
  sale: ShoppingCart,
  store: Store,
  transactionIn: ArrowDownLeft,
  transactionOut: ArrowUpRight,
  transfer: ArrowUpDown,
  transactions: ListChecks,
} satisfies Record<string, LucideIconComponent>;

export type AppIconName = keyof typeof ICONS;

type AppIconProps = Omit<ComponentProps<typeof Home>, 'color'> & {
  name: AppIconName;
  color?: string;
};

export function AppIcon({ name, color = '#111111', strokeWidth = 2, ...props }: AppIconProps) {
  const Icon = ICONS[name];

  return <Icon color={color} strokeWidth={strokeWidth} {...props} />;
}
