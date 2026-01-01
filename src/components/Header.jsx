import { memo } from "react";
import { Link, NavLink } from "react-router-dom";
import WishlistBadge from "./WishlistBadge";

const Header = () => (
  <header className="app-header">
    <Link to="/" className="brand" aria-label="Back to products">
      <span className="brand__dot" />
      Curated Goods
    </Link>
    <nav className="app-nav" aria-label="Primary">
      <NavLink to="/" end className="app-nav__link">
        Feed
      </NavLink>
    </nav>
    <WishlistBadge />
  </header>
);

export default memo(Header);
