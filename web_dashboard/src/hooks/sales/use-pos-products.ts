import { useInfiniteQuery } from "@tanstack/react-query";
import { useApi, useApiQuery } from "@/hooks/use-api";
import type {
  ApiProduct,
  PageResponse,
  PosProduct,
  ProductCategory,
} from "@/types/sales";

const PAGE_SIZE = 24;

export const POS_PRODUCTS_KEY = "pos-products";

const toPosProduct = (product: ApiProduct): PosProduct => {
  const inventory = product.inventory?.[0];
  return {
    id: product.id,
    inventoryId: inventory?.id ?? null,
    name: product.name,
    price: inventory?.unitSalePrice ?? product.price ?? 0,
    imageUrl: product.photoUrl,
    categoryId: product.productCategoryId,
    stockQuantity: product.totalQuantity ?? 0,
  };
};

export const useProductCategories = () =>
  useApiQuery<ProductCategory[]>("/categories", { staleTime: 5 * 60_000 });

export const usePosProducts = (name: string, categoryId: string | null) => {
  const { request } = useApi();

  const query = useInfiniteQuery({
    queryKey: [POS_PRODUCTS_KEY, { name, categoryId }],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      request<PageResponse<ApiProduct>>("/products", "GET", undefined, {
        page: pageParam,
        size: PAGE_SIZE,
        ...(name ? { name } : {}),
        ...(categoryId ? { categoryId } : {}),
      }),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.page + 1,
  });

  const products =
    query.data?.pages.flatMap((p) => p.content.map(toPosProduct)) ?? [];

  return { ...query, products };
};
