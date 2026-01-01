import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import useCategories from "../hooks/useCategories";
import useDebouncedValue from "../hooks/useDebouncedValue";
import { parseNumberParam, updateSearchParams } from "../utils/url";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";
import SkeletonCard from "../components/SkeletonCard";

const Feed = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [priceRange, setPriceRange] = useState({
    min: searchParams.get("min") || "",
    max: searchParams.get("max") || "",
  });
  const paramsSignature = searchParams.toString();
  const priceFilter = useMemo(
    () => ({
      min: priceRange.min ? Number(priceRange.min) : undefined,
      max: priceRange.max ? Number(priceRange.max) : undefined,
    }),
    [priceRange.max, priceRange.min]
  );

  const debouncedSearch = useDebouncedValue(searchTerm, 400);
  const category = searchParams.get("category") || "all";
  const page = parseNumberParam(searchParams.get("page"), 1);

  useEffect(() => {
    setSearchTerm(searchParams.get("q") || "");
    setPriceRange({
      min: searchParams.get("min") || "",
      max: searchParams.get("max") || "",
    });
  }, [paramsSignature]);

  const { categories: allCategories } = useCategories();
  const {
    products,
    total,
    loading,
    error,
    maxPages,
    pageSize,
    refetch,
    availableCategories,
  } = useProducts({
    query: debouncedSearch,
    category,
    page,
    priceRange: priceFilter,
  });

  const updateParams = useCallback(
    (updates) => {
      const nextParams = updateSearchParams(searchParams, updates);
      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    if (maxPages && page > maxPages) {
      updateParams({ page: 1 });
    }
  }, [maxPages, page, updateParams]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    updateParams({ q: value || undefined, page: 1 });
  };

  const handleCategoryChange = (value) => {
    updateParams({ category: value === "all" ? undefined : value, page: 1 });
  };

  const handlePriceChange = (nextRange) => {
    setPriceRange(nextRange);
    updateParams({
      min: nextRange.min || undefined,
      max: nextRange.max || undefined,
      page: 1,
    });
  };

  const handlePageChange = (nextPage) => {
    updateParams({ page: nextPage });
  };

  const summary = useMemo(() => {
    if (!total) return "No products found";
    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);
    return `Showing ${start}-${end} of ${total}`;
  }, [page, pageSize, total]);

  const categoryOptions = useMemo(() => {
    const source =
      (availableCategories && availableCategories.length
        ? availableCategories
        : allCategories) || [];
    const normalized = source.map((cat) => {
      const value = typeof cat === "string" ? cat : String(cat);
      return { value, label: value };
    });
    return [{ value: "all", label: "All categories" }, ...normalized];
  }, [allCategories, availableCategories]);

  return (
    <main className="page">
      <section className="page__hero">
        <div>
          <p className="eyebrow">Discover</p>
          <h1>Scalable product discovery</h1>
          <p className="subtitle">
            Search, filter, and curate products with cached requests and a
            resilient UI.
          </p>
        </div>
        <span className="summary" aria-live="polite">
          {summary}
        </span>
      </section>

      <section className="page__content">
        <div className="controls">
          <label className="field" aria-label="Search products">
            <span className="field__label">Search</span>
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search by title"
              aria-label="Search products by title"
            />
          </label>

          <div className="filters">
            <label className="field" aria-label="Filter by category">
              <span className="field__label">Category</span>
              <select
                value={category}
                onChange={(event) => handleCategoryChange(event.target.value)}
                aria-label="Category filter"
              >
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="filters__prices" aria-label="Filter by price range">
              <label className="field small">
                <span className="field__label">Min price</span>
                <input
                  type="number"
                  min="0"
                  value={priceRange.min ?? ""}
                  onChange={(event) =>
                    handlePriceChange({ ...priceRange, min: event.target.value })
                  }
                  aria-label="Minimum price"
                />
              </label>
              <label className="field small">
                <span className="field__label">Max price</span>
                <input
                  type="number"
                  min="0"
                  value={priceRange.max ?? ""}
                  onChange={(event) =>
                    handlePriceChange({ ...priceRange, max: event.target.value })
                  }
                  aria-label="Maximum price"
                />
              </label>
            </div>
          </div>
        </div>

        {error ? (
          <div className="panel panel--error" role="alert">
            <p>We hit a snag loading products.</p>
            <button
              className="button"
              onClick={() => refetch(page)}
              aria-label="Retry loading"
            >
              Retry
            </button>
          </div>
        ) : null}

        {loading && !products.length ? (
          <div className="grid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : null}

        {!loading && !products.length && !error ? (
          <div className="panel panel--muted" role="status" aria-live="polite">
            <p className="panel__title">No results</p>
            <p className="panel__copy">Try adjusting the search or filters.</p>
          </div>
        ) : null}

        <div className="grid" role="list" aria-label="Product list">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {loading && products.length ? <Loader label="Refreshing..." /> : null}

        <Pagination
          currentPage={page}
          totalPages={maxPages}
          onPageChange={handlePageChange}
        />
      </section>
    </main>
  );
};

export default Feed;
