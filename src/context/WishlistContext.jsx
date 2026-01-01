import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";

const WishlistContext = createContext();

const reducer = (state, action) => {
  switch (action.type) {
    case "init":
      return { items: action.payload || [] };
    case "toggle": {
      const exists = state.items.find((item) => item.id === action.payload.id);
      if (exists) {
        return {
          items: state.items.filter((item) => item.id !== action.payload.id),
        };
      }
      return { items: [...state.items, action.payload] };
    }
    default:
      return state;
  }
};

const loadWishlist = () => {
  try {
    const raw = localStorage.getItem("wishlist");
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn("Failed to read wishlist", error);
    return [];
  }
};

export const WishlistProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, { items: [] });

  useEffect(() => {
    dispatch({ type: "init", payload: loadWishlist() });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("wishlist", JSON.stringify(state.items));
    } catch (error) {
      console.warn("Failed to persist wishlist", error);
    }
  }, [state.items]);

  const toggleItem = useCallback((product) => {
    dispatch({ type: "toggle", payload: product });
  }, []);

  const isWished = useCallback(
    (id) => state.items.some((item) => item.id === id),
    [state.items]
  );

  const value = useMemo(
    () => ({
      wishlist: state.items,
      count: state.items.length,
      toggleItem,
      isWished,
    }),
    [state.items, toggleItem, isWished]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return context;
};
