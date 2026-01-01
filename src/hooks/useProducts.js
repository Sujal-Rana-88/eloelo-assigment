import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchProducts, PRODUCTS_PAGE_LIMIT } from "../api/products";

const initialState = {
  products: [],
  total: 0,
  loading: false,
  error: null,
  availableCategories: [],
};

const useProducts = ({ query, category, page, priceRange }) => {
  const [state, setState] = useState(initialState);
  const abortRef = useRef();

  const safePriceRange = useMemo(() => {
    if (!priceRange) return undefined;
    const min = Number(priceRange.min);
    const max = Number(priceRange.max);
    return {
      min: Number.isFinite(min) ? min : undefined,
      max: Number.isFinite(max) ? max : undefined,
    };
  }, [priceRange]);

  const load = useCallback(
    async (currentPage = page) => {
      // Cancel any in-flight request before firing a new one.
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const response = await fetchProducts({
          query,
          category,
          page: currentPage,
          priceRange: safePriceRange,
          signal: controller.signal,
          pageSize: PRODUCTS_PAGE_LIMIT,
        });
        setState({
          products: response.products,
          total: response.total,
          loading: false,
          error: null,
          availableCategories: response.availableCategories,
        });
      } catch (error) {
        if (error.name === "AbortError") return;
        setState((prev) => ({ ...prev, loading: false, error }));
      }
    },
    [category, page, query, safePriceRange]
  );

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  const maxPages = useMemo(() => {
    if (!state.total) return 0;
    return Math.ceil(state.total / PRODUCTS_PAGE_LIMIT);
  }, [state.total]);

  return {
    ...state,
    pageSize: PRODUCTS_PAGE_LIMIT,
    maxPages,
    refetch: load,
  };
};

export default useProducts;
