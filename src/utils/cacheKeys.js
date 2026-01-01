export const buildProductsKey = ({
  query = "",
  category = "all",
  page = 1,
  pageSize = 12,
  priceRange,
}) => {
  const min = priceRange?.min ?? "";
  const max = priceRange?.max ?? "";
  return [
    "products",
    `q=${query || "all"}`,
    `category=${category || "all"}`,
    `page=${page}`,
    `size=${pageSize}`,
    `min=${min}`,
    `max=${max}`,
  ].join("|");
};

export const buildProductDetailKey = (id) => `product|${id}`;
export const buildCategoriesKey = () => "product_categories";
