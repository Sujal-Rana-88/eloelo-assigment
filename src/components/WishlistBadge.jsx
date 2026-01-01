import { memo } from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";

const WishlistBadge = () => {
  const { count } = useWishlist();
  return (
    <Link to="/" className="wishlist-badge" aria-label="Wishlist">
      <span aria-hidden="true">♡</span>
      <span className="wishlist-badge__count" aria-label="Wishlist count">
        {count}
      </span>
    </Link>
  );
};

export default memo(WishlistBadge);
