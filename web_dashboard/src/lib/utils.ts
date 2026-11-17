import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrentUser } from "@/types/auth";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type NameLike = Pick<CurrentUser, "username" | "phoneNumber">;

export const getUserDisplayName = (user?: NameLike | null) => {
  if (!user) return "";
  return user.username || user.phoneNumber || "";
};

export const getUserInitials = (user?: NameLike | null) => {
  const name = getUserDisplayName(user);
  return name ? name.slice(0, 2).toUpperCase() : "?";
};

/** Business name for merchants, institution name for lenders. */
export const getOrganisationName = (user?: CurrentUser | null) =>
  user?.financialInstitution?.name ?? user?.currentBusiness?.name ?? "";

export const formatUserType = (type?: string | null) =>
  type
    ? type
        .toLowerCase()
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : "";
