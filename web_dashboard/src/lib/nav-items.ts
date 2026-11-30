import {
  BarChart3,
  Building2,
  FileText,
  HandCoins,
  LayoutDashboard,
  Percent,
  ShoppingCart,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserType } from "@/types/auth";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  children?: NavItem[];
}

export const MERCHANT_NAV: NavItem[] = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Make Sale", path: "/dashboard/make-sale", icon: ShoppingCart },
  { label: "Loan Requests", path: "/dashboard/loan-requests", icon: HandCoins },
  { label: "Reports", path: "/dashboard/reports", icon: BarChart3 },
];

export const LENDER_NAV: NavItem[] = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Loan Applications", path: "/dashboard/applications", icon: FileText },
  { label: "Businesses", path: "/dashboard/businesses", icon: Building2 },
  { label: "Lending Rates", path: "/dashboard/rates", icon: Percent },
];

export const getNavItems = (userType?: UserType | null): NavItem[] => {
  if (userType === "FINANCIAL_INSTITUTION") return LENDER_NAV;
  if (userType === "MERCHANT") return MERCHANT_NAV;
  return [];
};
