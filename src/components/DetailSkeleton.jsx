const DetailSkeleton = () => (
  <div className="detail-skeleton" aria-hidden="true">
    <div className="detail-skeleton__media shimmer" />
    <div className="detail-skeleton__content">
      <div className="skeleton__line" />
      <div className="skeleton__line short" />
      <div className="skeleton__line tiny" />
    </div>
  </div>
);

export default DetailSkeleton;
