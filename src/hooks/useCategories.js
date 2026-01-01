import { useEffect, useRef, useState } from "react";
import { fetchCategories } from "../api/products";

const useCategories = () => {
  const [state, setState] = useState({
    categories: [],
    loading: false,
    error: null,
  });
  const abortRef = useRef();

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    const load = async () => {
      setState((prev) => ({ ...prev, loading: true }));
      try {
        const data = await fetchCategories({ signal: controller.signal });
        setState({ categories: data, loading: false, error: null });
      } catch (error) {
        if (error.name === "AbortError") return;
        setState({ categories: [], loading: false, error });
      }
    };

    load();
    return () => controller.abort();
  }, []);

  return state;
};

export default useCategories;
