export const SHOP_SORT_VALUES = [
  "newest",
  "oldest",
  "price-low-to-high",
  "price-high-to-low",
] as const;

export type ShopSort = (typeof SHOP_SORT_VALUES)[number];

export const DEFAULT_SHOP_SORT: ShopSort = "newest";

export const SHOP_SORT_OPTIONS: readonly {
  value: ShopSort;
  label: string;
}[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price-low-to-high", label: "Price: Low to High" },
  { value: "price-high-to-low", label: "Price: High to Low" },
];

export function isShopSort(value: unknown): value is ShopSort {
  return (
    typeof value === "string" &&
    (SHOP_SORT_VALUES as readonly string[]).includes(value)
  );
}

export function parseShopSort(value: string | null | undefined): ShopSort {
  if (typeof value !== "string") {
    return DEFAULT_SHOP_SORT;
  }

  const trimmed = value.trim();
  return isShopSort(trimmed) ? trimmed : DEFAULT_SHOP_SORT;
}
