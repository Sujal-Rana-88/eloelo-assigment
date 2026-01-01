import { Link, useParams } from "react-router-dom";
import { useMemo } from "react";
import useProductDetail from "../hooks/useProductDetail";
import Loader from "../components/Loader";
import DetailSkeleton from "../components/DetailSkeleton";
import { useWishlist } from "../context/WishlistContext";
import { formatCurrency } from "../utils/format";

const ProductDetail = () => {
  const { id } = useParams();
  const productId = useMemo(() => Number(id), [id]);
  const { product, loading, error, refetch } = useProductDetail(productId);
  const { toggleItem, isWished } = useWishlist();
  const wished = product ? isWished(product.id) : false;

  if (loading && !product) {
    return (
      <section className="page page--detail">
        <DetailSkeleton />
      </section>
    );
  }

  if (error) {
    return (
      <section className="page page--detail">
        <div className="panel panel--error" role="alert">
          <p>Unable to load this product.</p>
          <button
            className="button"
            onClick={() => refetch(productId)}
            aria-label="Retry loading"
          >
            Retry
          </button>
        </div>
        <Link to="/" className="link">
          Back to feed
        </Link>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="page page--detail">
        <div className="panel panel--error" role="alert">
          <p>Product not found.</p>
        </div>
        <Link to="/" className="link">
          Back to feed
        </Link>
      </section>
    );
  }

  return (
    <section className="page page--detail">
      <div className="detail-card">
        <div className="detail-card__media">
          <img src={product.thumbnail} alt={product.title} />
        </div>
        <div className="detail-card__content">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.title}</h1>
          <p className="subtitle">{product.description}</p>
          <p className="detail-card__price">{formatCurrency(product.price)}</p>
          <div className="detail-card__meta">
            <div>
              <p>Rating</p>
              <strong aria-label={`Rating ${product.rating}`}>
                {product.rating} / 5
              </strong>
            </div>
            <div>
              <p>Stock</p>
              <strong>{product.stock}</strong>
            </div>
            <div>
              <p>Brand</p>
              <strong>{product.brand}</strong>
            </div>
          </div>
          <div className="detail-card__actions">
            <button
              className={`button ${wished ? "is-active" : ""}`}
              onClick={() => toggleItem(product)}
              aria-pressed={wished}
              aria-label={
                wished
                  ? `Remove ${product.title} from wishlist`
                  : `Add ${product.title} to wishlist`
              }
            >
              {wished ? "Saved to wishlist" : "Save to wishlist"}
            </button>
            <Link to="/" className="link">
              Back to feed
            </Link>
          </div>
        </div>
      </div>
      {loading ? <Loader label="Refreshing detail..." /> : null}
    </section>
  );
};

export default ProductDetail;
