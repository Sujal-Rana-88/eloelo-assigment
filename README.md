## Quickstart
- Install: `npm install`
- Dev server: `npm start` then open http://localhost:3000
- Tests: `npm test `

## Features
- Feed with pagination, debounced search, category and price filters; filters persist via query params and survive refresh.
- Detail view (`/product/:id`) loads lazily with a skeleton, handles invalid IDs gracefully, and shows wishlist actions.
- Custom cache (5‑minute TTL) keyed per page/filter + fetch retry with exponential backoff + request aborting on param change/unmount to avoid duplicate calls.
- Global wishlist stored in `localStorage` with a header badge; React.memo/useCallback minimize unnecessary re-renders.
- Global error boundary, explicit loading/empty/error states, keyboard-friendly controls, ARIA labels, and responsive layout.

## Architecture
- `src/api`: Fetch helpers using only allowed endpoints (`/products`, `/products/search`, `/products/categories`, `/products/{id}`) with caching/backoff.
- `src/cache`: Reusable TTL cache.
- `src/hooks`: Data hooks (`useProducts`, `useProductDetail`, `useCategories`, `useDebouncedValue`).
- `src/context`: Wishlist context with persistence.
- `src/components`: UI building blocks (cards, filters, pagination, loaders, error/empty states, layout).
- `src/pages`: Feed and lazy-loaded detail routes.

## Performance Notes
1) **Avoided redundant fetches on rapid filter/search changes** by memoizing filter payloads, debouncing search, caching responses by query + filters + page, and aborting in-flight requests.  
2) **Reduced re-renders of list items** by memoizing `ProductCard`, stabilizing handlers with `useCallback`, and memoizing derived values (pagination lists, summaries, filter options).

## Testing
- Unit: cache expiry behavior (`src/cache/cache.test.js`).
- Integration: feed → detail navigation with wishlist interaction (`src/App.integration.test.js`)
