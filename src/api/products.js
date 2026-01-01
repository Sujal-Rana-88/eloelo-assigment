import { fetchJson } from "./client";
import {
  buildCategoriesKey,
  buildProductDetailKey,
  buildProductsKey,
} from "../utils/cacheKeys";
import { appCache, DEFAULT_TTL } from "../cache/cache";

const PAGE_LIMIT = 12;

const fetchPage = async ({ query, skip, limit, signal }) => {
  const key = `raw|${query || "all"}|${skip}|${limit}`;
  const cached = appCache.get(key);
  if (cached) return cached;

  const path = query ? "/products/search" : "/products";
  const params = { limit, skip, q: query || undefined };

  const data = await fetchJson({
    path,
    params,
    signal,
    cacheKey: key,
  });

  appCache.set(key, data, DEFAULT_TTL);
  return data;
};

export const fetchProducts = async ({
  query,
  category,
  page = 1,
  priceRange,
  signal,
  pageSize = PAGE_LIMIT,
}) => {
  const cacheKey = buildProductsKey({
    query,
    category,
    page,
    priceRange,
    pageSize,
  });
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const filtered = [];
  const categorySet = new Set();

  let rawSkip = 0;
  let totalFromApi = null;

  // Keep pulling pages until we have enough filtered items to satisfy the requested page.
  while (filtered.length < endIndex) {
    const response = await fetchPage({
      query,
      skip: rawSkip,
      limit: pageSize,
      signal,
    });

    totalFromApi = response.total;

    const filteredSlice = (response.products || []).filter((product) => {
      const matchesCategory =
        !category || category === "all" || product.category === category;
      const withinMin =
        priceRange?.min !== undefined ? product.price >= priceRange.min : true;
      const withinMax =
        priceRange?.max !== undefined ? product.price <= priceRange.max : true;
      return matchesCategory && withinMin && withinMax;
    });

    filtered.push(...filteredSlice);
    filteredSlice.forEach((item) => categorySet.add(item.category));
    rawSkip += pageSize;

    if (totalFromApi !== null && rawSkip >= totalFromApi) break;
  }

  // If we didn't scan the full dataset, fall back to server total as an upper bound.
  const estimatedTotal =
    totalFromApi === null
      ? filtered.length
      : Math.max(filtered.length, totalFromApi);

  const result = {
    products: filtered.slice(startIndex, endIndex),
    total: estimatedTotal,
    page,
    pageSize,
    availableCategories: Array.from(categorySet).sort((a, b) =>
      a.localeCompare(b)
    ),
  };

  appCache.set(cacheKey, result, DEFAULT_TTL);
  return result;
};

export const fetchProductById = async ({ id, signal }) => {
  const cacheKey = buildProductDetailKey(id);
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const data = await fetchJson({
    path: `/products/${id}`,
    signal,
    cacheKey,
  });
  appCache.set(cacheKey, data, DEFAULT_TTL);
  return data;
};

export const fetchCategories = async ({ signal } = {}) => {
  const cacheKey = buildCategoriesKey();
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const data = await fetchJson({
    path: "/products/categories",
    signal,
    cacheKey,
  });

  const normalized = (data || []).map((item) => {
    if (typeof item === "string") return item;
    if (item?.slug) return item.slug;
    if (item?.name) return item.name;
    return String(item);
  });

  const sorted = normalized.sort((a, b) => a.localeCompare(b));
  appCache.set(cacheKey, sorted, DEFAULT_TTL);
  return sorted;
};

export const PRODUCTS_PAGE_LIMIT = PAGE_LIMIT;
