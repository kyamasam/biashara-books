/** Every lender query key starts with LENDER_KEY so decisions can invalidate them all at once. */
export const LENDER_KEY = ["lender"] as const;

export const lenderKeys = {
  applications: (params?: Record<string, unknown>) => [...LENDER_KEY, "applications", params ?? {}] as const,
  applicationCounts: () => [...LENDER_KEY, "applications", "counts"] as const,
  application: (id: string) => [...LENDER_KEY, "application", id] as const,
  products: () => [...LENDER_KEY, "products"] as const,
  businesses: () => [...LENDER_KEY, "businesses"] as const,
  business: (businessId: string, part: string, params?: Record<string, unknown>) =>
    [...LENDER_KEY, "business", businessId, part, params ?? {}] as const,
};
