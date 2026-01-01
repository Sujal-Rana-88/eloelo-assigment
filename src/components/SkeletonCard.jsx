const SkeletonCard = () => (
  <div className="product-card skeleton" aria-hidden="true">
    <div className="product-card__media shimmer" />
    <div className="product-card__body">
      <div className="skeleton__line short" />
      <div className="skeleton__line" />
      <div className="skeleton__line tiny" />
    </div>
  </div>
);

export default SkeletonCard;
