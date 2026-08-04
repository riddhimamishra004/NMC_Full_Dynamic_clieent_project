import { createContext, useContext, useEffect, useState } from 'react';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nmc-wishlist')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('nmc-wishlist', JSON.stringify(items));
  }, [items]);

  const isWishlisted = (id) => items.some((i) => i._id === id);

  const toggleWishlist = (product) => {
    setItems((prev) => {
      const exists = prev.some((i) => i._id === product._id);
      if (exists) return prev.filter((i) => i._id !== product._id);
      return [...prev, product];
    });
  };

  const removeFromWishlist = (id) => setItems((prev) => prev.filter((i) => i._id !== id));

  return (
    <WishlistContext.Provider
      value={{ items, count: items.length, isWishlisted, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
