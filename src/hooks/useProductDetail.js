import { useCallback, useEffect, useRef, useState } from "react";
import { fetchProductById } from "../api/products";

const useProductDetail = (id) => {
  const [state, setState] = useState({
    product: null,
    loading: false,
    error: null,
  });
  const abortRef = useRef();

  const load = useCallback(
    async (productId = id) => {
      if (!productId) return;
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const data = await fetchProductById({
          id: productId,
          signal: controller.signal,
        });
        setState({ product: data, loading: false, error: null });
      } catch (error) {
        if (error.name === "AbortError") return;
        if (error.status === 404) {
          setState({ product: null, loading: false, error: null });
          return;
        }
        setState({ product: null, loading: false, error });
      }
    },
    [id]
  );

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  return { ...state, refetch: load };
};

export default useProductDetail;
