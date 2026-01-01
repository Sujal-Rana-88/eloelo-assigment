import { Link } from "react-router-dom";
import { memo, useCallback } from "react";
import { formatCurrency } from "../utils/format";
import { useWishlist } from "../context/WishlistContext";

const ProductCard = ({ product }) => {
  const { toggleItem, isWished } = useWishlist();
  const wished = isWished(product.id);

  const handleWishlist = useCallback(
    (event) => {
      event.stopPropagation();
      event.preventDefault();
      toggleItem(product);
    },
    [product, toggleItem]
  );

  return (
    <article
      className="product-card"
      aria-label={`${product.title} card`}
      role="listitem"
    >
      <Link
        to={`/product/${product.id}`}
        className="product-card__link"
        aria-label={`View ${product.title} details`}
      >
        <div className="product-card__media">
          <img src={product.thumbnail} alt={product.title} loading="lazy" />
        </div>
        <div className="product-card__body">
          <h3>{product.title}</h3>
          <p className="product-card__description">{product.description}</p>
          <div className="product-card__meta">
            <span className="product-card__price">
              {formatCurrency(product.price)}
            </span>
            <button
              className={`wishlist-toggle ${wished ? "is-active" : ""}`}
              onClick={handleWishlist}
              aria-pressed={wished}
              aria-label={
                wished
                  ? `Remove ${product.title} from wishlist`
                  : `Add ${product.title} to wishlist`
              }
            >
              {wished ? "♥" : "♡"}
            </button>
          </div>
          <p className="product-card__category">{product.category}</p>
        </div>
      </Link>
    </article>
  );
};

export default memo(ProductCard);
