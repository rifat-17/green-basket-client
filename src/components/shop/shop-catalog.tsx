"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { CategoryFilter } from "@/components/shop/category-filter";
import { ProductCard } from "@/components/shop/product-card";
import {
  ProductEmptyState,
  ProductErrorState,
  ProductGridSkeleton,
} from "@/components/shop/product-states";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_SHOP_SORT,
  SHOP_SORT_OPTIONS,
  isShopSort,
  parseShopSort,
} from "@/lib/shop-sort";
import { fetchActiveCategories } from "@/services/categories";
import {
  fetchShopCatalog,
  type ShopCatalogPagination,
} from "@/services/shop-products";
import { fetchActiveStores } from "@/services/stores";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

const CATALOG_PAGE_LIMIT = 12;
const SEARCH_DEBOUNCE_MS = 300;
const PRICE_DEBOUNCE_MS = 300;

interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
}

interface CatalogStore {
  id: string;
  name: string;
}

function toCategorySlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (typeof error === "object" &&
      error !== null &&
      "name" in error &&
      (error as { name?: unknown }).name === "AbortError")
  );
}

function mapActiveCategories(categories: Category[]): CatalogCategory[] {
  return categories
    .filter((category) => category.isActive !== false)
    .map((category) => ({
      id: category._id,
      name: category.name,
      slug: category.slug || toCategorySlug(category.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function findCategoryByParam(
  categories: readonly CatalogCategory[],
  rawCategory: string
): CatalogCategory | undefined {
  const normalized = rawCategory.trim().toLowerCase();

  if (!normalized) {
    return undefined;
  }

  return categories.find(
    (category) =>
      category.slug.toLowerCase() === normalized ||
      category.name.toLowerCase() === normalized ||
      toCategorySlug(category.name) === normalized
  );
}

function parsePage(value: string | null): number {
  if (!value) {
    return 1;
  }

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    return 1;
  }

  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

interface ParsedPrice {
  value: number | undefined;
  invalid: boolean;
}

function parsePriceValue(value: string | null): ParsedPrice {
  if (value === null) {
    return { value: undefined, invalid: false };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { value: undefined, invalid: false };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { value: undefined, invalid: true };
  }

  return { value: parsed, invalid: false };
}

function parseAvailability(value: string | null): boolean | undefined {
  if (value === null) {
    return undefined;
  }

  const normalized = value.trim();
  if (normalized === "true") {
    return true;
  }

  if (normalized === "false") {
    return false;
  }

  return undefined;
}

function CatalogPagination({
  pagination,
  onPageChange,
}: {
  pagination: ShopCatalogPagination;
  onPageChange: (page: number) => void;
}) {
  const start =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);
  const hasMultiplePages = pagination.totalPages > 1;
  const pageLabel = (
    <span className="rounded-full bg-secondary/60 px-3.5 py-1.5 text-sm font-medium text-charcoal whitespace-nowrap">
      Page{" "}
      <span className="font-bold text-forest tabular-nums">
        {pagination.page}
      </span>{" "}
      of{" "}
      <span className="font-bold text-forest tabular-nums">
        {pagination.totalPages}
      </span>
    </span>
  );

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-[1.5rem] border border-forest/10 bg-card px-4 py-3.5 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_12px_30px_-24px_rgba(23,76,53,0.28)] sm:flex-row sm:px-5">
      <p className="text-center text-sm text-muted-foreground sm:text-left">
        Showing{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {start}-{end}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-charcoal tabular-nums">
          {pagination.total}
        </span>{" "}
        products
      </p>

      {hasMultiplePages ? (
        <nav
          aria-label="Shop pagination"
          className="flex items-center justify-center gap-2"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.max(1, pagination.page - 1))}
            disabled={!pagination.hasPreviousPage || pagination.page <= 1}
            aria-label="Previous page"
            className="h-9 gap-1 rounded-full border-forest/15 bg-cream/40 px-3.5 text-forest hover:border-forest hover:bg-forest hover:text-cream"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Previous</span>
          </Button>
          {pageLabel}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={
              !pagination.hasNextPage || pagination.page >= pagination.totalPages
            }
            aria-label="Next page"
            className="h-9 gap-1 rounded-full border-forest/15 bg-cream/40 px-3.5 text-forest hover:border-forest hover:bg-forest hover:text-cream"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      ) : (
        pageLabel
      )}
    </div>
  );
}

function ShopCatalogFallback() {
  return (
    <div className="space-y-6">
      <div className="rounded-[1.5rem] border border-forest/10 bg-card/90 p-5 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_18px_40px_-30px_rgba(23,76,53,0.25)] backdrop-blur-sm sm:p-6">
        <div className="space-y-5" aria-hidden="true">
          <div className="space-y-2">
            <div className="h-4 w-28 animate-pulse rounded-full bg-muted" />
            <div className="h-11 w-full animate-pulse rounded-full bg-muted" />
          </div>
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            <div className="space-y-2">
              <div className="h-3 w-14 animate-pulse rounded-full bg-muted" />
              <div className="h-11 w-full animate-pulse rounded-full bg-muted" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-20 animate-pulse rounded-full bg-muted" />
              <div className="h-11 w-full animate-pulse rounded-full bg-muted" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-14 animate-pulse rounded-full bg-muted" />
              <div className="h-11 w-full animate-pulse rounded-full bg-muted" />
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="mb-2 h-3 w-20 animate-pulse rounded-full bg-muted lg:sr-only" />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="h-3 w-20 animate-pulse rounded-full bg-muted" />
                  <div className="h-11 animate-pulse rounded-full bg-muted" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 w-20 animate-pulse rounded-full bg-muted" />
                  <div className="h-11 animate-pulse rounded-full bg-muted" />
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-4 border-t border-forest/10 pt-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="h-7 w-28 animate-pulse rounded-full bg-muted" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  className="h-9 w-20 animate-pulse rounded-full bg-muted"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <ProductGridSkeleton count={CATALOG_PAGE_LIMIT} />
    </div>
  );
}

function ShopCatalogContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<ShopCatalogPagination | null>(
    null
  );
  const [storeOptions, setStoreOptions] = useState<CatalogStore[]>([]);
  const [isLoadingStores, setIsLoadingStores] = useState<boolean>(true);
  const [storeLoadError, setStoreLoadError] = useState<string | null>(null);
  const [activeCategories, setActiveCategories] = useState<CatalogCategory[]>(
    []
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const urlSearch = useMemo(
    () => new URLSearchParams(searchParamsString).get("search")?.trim() ?? "",
    [searchParamsString]
  );

  const urlMinPrice = useMemo(
    () =>
      new URLSearchParams(searchParamsString).get("minPrice")?.trim() ?? "",
    [searchParamsString]
  );

  const urlMaxPrice = useMemo(
    () =>
      new URLSearchParams(searchParamsString).get("maxPrice")?.trim() ?? "",
    [searchParamsString]
  );

  const urlStoreId = useMemo(
    () =>
      new URLSearchParams(searchParamsString).get("storeId")?.trim() ?? "",
    [searchParamsString]
  );

  const urlSort = useMemo(
    () => parseShopSort(new URLSearchParams(searchParamsString).get("sort")),
    [searchParamsString]
  );

  const urlAvailability = useMemo(() => {
    const value =
      new URLSearchParams(searchParamsString).get("availability")?.trim() ??
      "";

    return value === "true" || value === "false" ? value : "";
  }, [searchParamsString]);

  const [searchInput, setSearchInput] = useState<string>(() => urlSearch);
  const [minPriceInput, setMinPriceInput] = useState<string>(
    () => urlMinPrice
  );
  const [maxPriceInput, setMaxPriceInput] = useState<string>(
    () => urlMaxPrice
  );
  const pendingSearchCommitRef = useRef<string | null>(null);
  const pendingPriceCommitRef = useRef<string | null>(null);
  const previousUrlSearchRef = useRef<string>(urlSearch);
  const previousUrlPricesRef = useRef<{ min: string; max: string }>({
    min: urlMinPrice,
    max: urlMaxPrice,
  });

  const parsedMinPriceInput = parsePriceValue(minPriceInput);
  const parsedMaxPriceInput = parsePriceValue(maxPriceInput);
  let priceValidationMessage: string | null = null;

  if (parsedMinPriceInput.invalid || parsedMaxPriceInput.invalid) {
    priceValidationMessage =
      "Enter a valid non-negative number for the minimum and maximum prices.";
  } else if (
    parsedMinPriceInput.value !== undefined &&
    parsedMaxPriceInput.value !== undefined &&
    parsedMinPriceInput.value > parsedMaxPriceInput.value
  ) {
    priceValidationMessage =
      "Minimum price must be less than or equal to maximum price.";
  }

  const rawCategoryParam = useMemo(
    () =>
      new URLSearchParams(searchParamsString).get("category")?.trim() ?? "",
    [searchParamsString]
  );

  const productCategories = useMemo(() => {
    const byId = new Map<string, CatalogCategory>();

    for (const product of products) {
      if (!product.categoryId || !product.category) {
        continue;
      }

      if (!byId.has(product.categoryId)) {
        byId.set(product.categoryId, {
          id: product.categoryId,
          name: product.category,
          slug: toCategorySlug(product.category),
        });
      }
    }

    return Array.from(byId.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [products]);

  const categoryOptions =
    activeCategories.length > 0 ? activeCategories : productCategories;

  const categories = useMemo(
    () => ["All", ...categoryOptions.map((category) => category.name)],
    [categoryOptions]
  );

  const selectedCategory = useMemo(
    () =>
      findCategoryByParam(categoryOptions, rawCategoryParam)?.name ?? "All",
    [categoryOptions, rawCategoryParam]
  );

  const handleSelectCategory = useCallback(
    (category: string) => {
      const nextParams = new URLSearchParams(searchParamsString);

      if (category === "All") {
        nextParams.delete("category");
      } else {
        const match = categoryOptions.find(
          (option) => option.name === category
        );

        if (!match) {
          return;
        }

        nextParams.set("category", match.slug || toCategorySlug(match.name));
      }

      // Changing a filter starts a new result set from the first page.
      nextParams.delete("page");

      const nextQuery = nextParams.toString();
      if (nextQuery === searchParamsString) {
        return;
      }

      router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    },
    [categoryOptions, pathname, router, searchParamsString]
  );

  const handleStoreChange = useCallback(
    (storeId: string) => {
      const nextParams = new URLSearchParams(searchParamsString);
      const trimmedStoreId = storeId.trim();

      if (trimmedStoreId) {
        nextParams.set("storeId", trimmedStoreId);
      } else {
        nextParams.delete("storeId");
      }

      // Changing the store starts a new result set from the first page.
      nextParams.delete("page");

      const nextQuery = nextParams.toString();
      if (nextQuery === searchParamsString) {
        return;
      }

      router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParamsString]
  );

  const handleAvailabilityChange = useCallback(
    (availability: string) => {
      const nextParams = new URLSearchParams(searchParamsString);

      if (availability === "true" || availability === "false") {
        nextParams.set("availability", availability);
      } else {
        nextParams.delete("availability");
      }

      // Changing availability starts a new result set from the first page.
      nextParams.delete("page");

      const nextQuery = nextParams.toString();
      if (nextQuery === searchParamsString) {
        return;
      }

      router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParamsString]
  );

  const handleSortChange = useCallback(
    (sortValue: string) => {
      if (!isShopSort(sortValue)) {
        return;
      }

      const nextParams = new URLSearchParams(searchParamsString);

      if (sortValue === DEFAULT_SHOP_SORT) {
        nextParams.delete("sort");
      } else {
        nextParams.set("sort", sortValue);
      }

      // Changing the sort order starts a new result set from the first page.
      nextParams.delete("page");

      const nextQuery = nextParams.toString();
      if (nextQuery === searchParamsString) {
        return;
      }

      router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParamsString]
  );

  const handlePageChange = useCallback(
    (nextPage: number) => {
      const safePage =
        Number.isSafeInteger(nextPage) && nextPage >= 1 ? nextPage : 1;
      const nextParams = new URLSearchParams(searchParamsString);

      if (safePage > 1) {
        nextParams.set("page", String(safePage));
      } else {
        nextParams.delete("page");
      }

      const nextQuery = nextParams.toString();
      if (nextQuery === searchParamsString) {
        return;
      }

      router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParamsString]
  );

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  const handlePriceInputChange = useCallback(
    (rawValue: string, setInput: (value: string) => void) => {
      if (/^(?:\d+\.?\d*|\.\d+)?$/.test(rawValue)) {
        setInput(rawValue);
      }
    },
    []
  );

  useEffect(() => {
    const isSearchCommit =
      pendingSearchCommitRef.current === searchParamsString;
    if (isSearchCommit) {
      // URL change came from the debounced search commit; keep the raw input
      // so trailing whitespace is not stripped while typing.
      pendingSearchCommitRef.current = null;
    }

    const isPriceCommit = pendingPriceCommitRef.current === searchParamsString;
    if (isPriceCommit) {
      pendingPriceCommitRef.current = null;
    }

    if (!isSearchCommit && previousUrlSearchRef.current !== urlSearch) {
      setSearchInput(urlSearch);
    }
    previousUrlSearchRef.current = urlSearch;

    const previousPrices = previousUrlPricesRef.current;
    if (!isPriceCommit) {
      if (previousPrices.min !== urlMinPrice) {
        setMinPriceInput(urlMinPrice);
      }
      if (previousPrices.max !== urlMaxPrice) {
        setMaxPriceInput(urlMaxPrice);
      }
    }
    previousUrlPricesRef.current = { min: urlMinPrice, max: urlMaxPrice };
  }, [searchParamsString, urlMaxPrice, urlMinPrice, urlSearch]);

  useEffect(() => {
    const trimmedInput = searchInput.trim();

    if (trimmedInput === urlSearch) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const nextParams = new URLSearchParams(searchParamsString);

      if (trimmedInput) {
        nextParams.set("search", trimmedInput);
      } else {
        nextParams.delete("search");
      }

      // A new search starts from the first page.
      nextParams.delete("page");

      const nextQuery = nextParams.toString();
      if (nextQuery === searchParamsString) {
        return;
      }

      pendingSearchCommitRef.current = nextQuery;
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [pathname, router, searchInput, searchParamsString, urlSearch]);

  useEffect(() => {
    const trimmedMin = minPriceInput.trim();
    const trimmedMax = maxPriceInput.trim();
    const parsedMin = parsePriceValue(trimmedMin);
    const parsedMax = parsePriceValue(trimmedMax);

    if (parsedMin.invalid || parsedMax.invalid) {
      return;
    }

    if (trimmedMin === urlMinPrice && trimmedMax === urlMaxPrice) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const nextParams = new URLSearchParams(searchParamsString);

      if (trimmedMin) {
        nextParams.set("minPrice", trimmedMin);
      } else {
        nextParams.delete("minPrice");
      }

      if (trimmedMax) {
        nextParams.set("maxPrice", trimmedMax);
      } else {
        nextParams.delete("maxPrice");
      }

      // A new price range starts from the first page.
      nextParams.delete("page");

      const nextQuery = nextParams.toString();
      if (nextQuery === searchParamsString) {
        return;
      }

      pendingPriceCommitRef.current = nextQuery;
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    }, PRICE_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [
    pathname,
    router,
    minPriceInput,
    maxPriceInput,
    searchParamsString,
    urlMinPrice,
    urlMaxPrice,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStores() {
      setIsLoadingStores(true);
      setStoreLoadError(null);

      try {
        const fetchedStores = await fetchActiveStores(controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        const byId = new Map<string, CatalogStore>();

        for (const store of fetchedStores) {
          const id = typeof store.id === "string" ? store.id.trim() : "";
          const name =
            typeof store.name === "string" ? store.name.trim() : "";

          if (!id || !name || byId.has(id)) {
            continue;
          }

          byId.set(id, { id, name });
        }

        setStoreOptions(
          Array.from(byId.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        );
      } catch (storeError) {
        if (isAbortError(storeError)) {
          return;
        }

        setStoreOptions([]);
        setStoreLoadError(
          storeError instanceof Error && storeError.message
            ? storeError.message
            : "Unable to load stores. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingStores(false);
        }
      }
    }

    void loadStores();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams(searchParamsString);
      const rawCategory = params.get("category")?.trim() ?? "";
      const search = params.get("search")?.trim() || undefined;
      const parsedMinPrice = parsePriceValue(params.get("minPrice"));
      const parsedMaxPrice = parsePriceValue(params.get("maxPrice"));

      if (
        parsedMinPrice.invalid ||
        parsedMaxPrice.invalid ||
        (parsedMinPrice.value !== undefined &&
          parsedMaxPrice.value !== undefined &&
          parsedMinPrice.value > parsedMaxPrice.value)
      ) {
        setProducts([]);
        setPagination(null);
        setIsLoading(false);
        setError(null);
        return;
      }

      const minPrice = parsedMinPrice.value;
      const maxPrice = parsedMaxPrice.value;
      const storeId = params.get("storeId")?.trim() || undefined;
      const availability = parseAvailability(params.get("availability"));
      const sort = parseShopSort(params.get("sort"));
      const page = parsePage(params.get("page"));

      try {
        let catalogCategories: CatalogCategory[] = [];

        try {
          const fetchedCategories = await fetchActiveCategories(
            controller.signal
          );

          if (controller.signal.aborted) {
            return;
          }

          catalogCategories = mapActiveCategories(fetchedCategories);
          setActiveCategories(catalogCategories);
        } catch (categoriesError) {
          if (isAbortError(categoriesError)) {
            throw categoriesError;
          }

          if (rawCategory) {
            throw categoriesError;
          }

          setActiveCategories([]);
        }

        const matchedCategory = findCategoryByParam(
          catalogCategories,
          rawCategory
        );

        const { products: fetchedProducts, pagination: fetchedPagination } =
          await fetchShopCatalog({
            search,
            minPrice,
            maxPrice,
            storeId,
            categoryId: matchedCategory?.id,
            availability,
            sort,
            page,
            limit: CATALOG_PAGE_LIMIT,
            signal: controller.signal,
          });

        if (controller.signal.aborted) {
          return;
        }

        setProducts(fetchedProducts);
        setPagination(fetchedPagination);
      } catch (err) {
        if (isAbortError(err)) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load products. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProducts();

    return () => controller.abort();
  }, [searchParamsString, reloadToken]);

  return (
    <div className="space-y-6">
      <div className="rounded-[1.5rem] border border-forest/10 bg-card/90 p-5 shadow-[0_1px_2px_rgba(23,76,53,0.04),0_18px_40px_-30px_rgba(23,76,53,0.25)] backdrop-blur-sm sm:p-6">
        <div className="space-y-5">
          <div role="search" aria-label="Search products" className="space-y-2">
            <label
              htmlFor="shop-search"
              className="block text-sm font-semibold text-charcoal"
            >
              Search products
            </label>
            <div className="relative w-full">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-forest/80"
                aria-hidden="true"
              />
              <input
                id="shop-search"
                name="search"
                type="search"
                autoComplete="off"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search products, stores, or categories..."
                className="h-11 w-full rounded-full border border-forest/15 bg-cream/45 pr-4 pl-11 text-sm text-charcoal shadow-[inset_0_1px_2px_rgba(23,76,53,0.04)] transition-all duration-200 placeholder:text-muted-foreground hover:border-forest/25 focus:border-forest focus:bg-card focus:outline-none focus:ring-3 focus:ring-forest/15"
              />
            </div>
          </div>

          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            <div className="space-y-2">
              <label
                htmlFor="shop-store"
                className="block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase"
              >
                Store
              </label>
              <div className="space-y-1.5">
                <div className="relative w-full">
                  <select
                    id="shop-store"
                    name="storeId"
                    value={urlStoreId}
                    onChange={(event) => handleStoreChange(event.target.value)}
                    disabled={isLoadingStores}
                    aria-busy={isLoadingStores}
                    aria-describedby={
                      storeLoadError ? "shop-store-error" : undefined
                    }
                    className="h-11 w-full appearance-none rounded-full border border-forest/15 bg-card pr-10 pl-4 text-sm text-charcoal shadow-xs transition-colors hover:border-forest/25 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 disabled:cursor-not-allowed disabled:bg-muted/50 disabled:text-muted-foreground"
                  >
                    <option value="">All stores</option>
                    {storeOptions.map((store) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-forest"
                    aria-hidden="true"
                  />
                </div>
                {isLoadingStores ? (
                  <p
                    role="status"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Loading stores...
                  </p>
                ) : storeLoadError ? (
                  <p
                    id="shop-store-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {storeLoadError}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="shop-availability"
                className="block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase"
              >
                Availability
              </label>
              <div className="relative w-full">
                <select
                  id="shop-availability"
                  name="availability"
                  value={urlAvailability}
                  onChange={(event) =>
                    handleAvailabilityChange(event.target.value)
                  }
                  className="h-11 w-full appearance-none rounded-full border border-forest/15 bg-card pr-10 pl-4 text-sm text-charcoal shadow-xs transition-colors hover:border-forest/25 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15"
                >
                  <option value="">All</option>
                  <option value="true">In Stock</option>
                  <option value="false">Out of Stock</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-forest"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="shop-sort"
                className="block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase"
              >
                Sort by
              </label>
              <div className="relative w-full">
                <select
                  id="shop-sort"
                  name="sort"
                  value={urlSort}
                  onChange={(event) => handleSortChange(event.target.value)}
                  className="h-11 w-full appearance-none rounded-full border border-forest/15 bg-card pr-10 pl-4 text-sm text-charcoal shadow-xs transition-colors hover:border-forest/25 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15"
                >
                  {SHOP_SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-forest"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div
              role="group"
              aria-labelledby="shop-price-range-label"
              className="sm:col-span-2 lg:col-span-1"
            >
              <span
                id="shop-price-range-label"
                className="mb-2 block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase lg:sr-only"
              >
                Price range
              </span>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="shop-min-price"
                      className="block text-[11px] font-medium text-muted-foreground"
                    >
                      Minimum price
                    </label>
                    <input
                      id="shop-min-price"
                      name="minPrice"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={minPriceInput}
                      onChange={(event) =>
                        handlePriceInputChange(
                          event.target.value,
                          setMinPriceInput
                        )
                      }
                      placeholder="0"
                      aria-invalid={Boolean(priceValidationMessage)}
                      aria-describedby={
                        priceValidationMessage ? "shop-price-error" : undefined
                      }
                      className="h-11 w-full rounded-full border border-forest/15 bg-card px-4 text-sm text-charcoal shadow-xs transition-colors hover:border-forest/25 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="shop-max-price"
                      className="block text-[11px] font-medium text-muted-foreground"
                    >
                      Maximum price
                    </label>
                    <input
                      id="shop-max-price"
                      name="maxPrice"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={maxPriceInput}
                      onChange={(event) =>
                        handlePriceInputChange(
                          event.target.value,
                          setMaxPriceInput
                        )
                      }
                      placeholder="Any"
                      aria-invalid={Boolean(priceValidationMessage)}
                      aria-describedby={
                        priceValidationMessage ? "shop-price-error" : undefined
                      }
                      className="h-11 w-full rounded-full border border-forest/15 bg-card px-4 text-sm text-charcoal shadow-xs transition-colors hover:border-forest/25 focus:border-forest focus:outline-none focus:ring-3 focus:ring-forest/15 placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
                {priceValidationMessage ? (
                  <p
                    id="shop-price-error"
                    role="alert"
                    className="text-xs font-medium text-destructive"
                  >
                    {priceValidationMessage}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
          />
        </div>
      </div>

      {isLoading ? (
        <ProductGridSkeleton count={CATALOG_PAGE_LIMIT} />
      ) : error ? (
        <ProductErrorState message={error} onRetry={handleRetry} />
      ) : products.length === 0 ? (
        <ProductEmptyState
          selectedCategory={selectedCategory}
          onResetCategory={() => handleSelectCategory("All")}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
          {pagination && pagination.total > 0 ? (
            <CatalogPagination
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}

export function ShopCatalog() {
  return (
    <Suspense fallback={<ShopCatalogFallback />}>
      <ShopCatalogContent />
    </Suspense>
  );
}
