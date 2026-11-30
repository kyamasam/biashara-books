/** Spring PageResponse (1-based page). */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ProductCategory {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInventory {
  id: string;
  productId: string;
  quantity: number | null;
  inventoryType: string;
  unitMetric: string | null;
  unitPurchasePrice: number;
  unitSalePrice: number;
  priceIncludesTax: boolean;
}

/** Shape returned by GET /products (ProductResponse). */
export interface ApiProduct {
  id: string;
  name: string;
  photoUrl: string | null;
  description: string | null;
  productCategoryId: string | null;
  businessId: string;
  totalQuantity: number;
  price: number;
  inventory: ProductInventory[];
}

/** Product flattened for the POS: price and inventory come from the first inventory record. */
export interface PosProduct {
  id: string;
  inventoryId: string | null;
  name: string;
  price: number;
  imageUrl: string | null;
  categoryId: string | null;
  stockQuantity: number;
}

export interface CartLine {
  product: PosProduct;
  quantity: number;
}

export type SalePaymentMethod = "cash" | "mpesa";

export type SaleStatus = "pending" | "completed" | "failed";

export interface SalesItemRequest {
  inventoryId: string | null;
  quantity: number;
  unitPrice: number;
}

export interface SalesRequest {
  items: SalesItemRequest[];
  amountPaid: number;
  paymentMethod: SalePaymentMethod;
  customerPhone?: string;
}

export interface Sale {
  id: string;
  subTotal: number;
  taxTotal: number;
  total: number;
  amountPaid: number;
  paymentMethod: SalePaymentMethod;
  saleStatus: SaleStatus;
  createdAt: string | null;
}
