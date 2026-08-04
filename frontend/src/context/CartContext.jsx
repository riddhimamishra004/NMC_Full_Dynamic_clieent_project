import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();

const getKey = (item) => item._id || item.id;

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('nmc-cart')) || [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('nmc-cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product, qty = 1, { openDrawer = true } = {}) => {
    const key = getKey(product);
    setItems((prev) => {
      const existing = prev.find((i) => getKey(i) === key);
      if (existing) {
        return prev.map((i) =>
          getKey(i) === key ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { ...product, qty }];
    });
    if (openDrawer) setDrawerOpen(true);
  };

  const changeQty = (id, delta) => {
    setItems((prev) =>
      prev
        .map((i) => (getKey(i) === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id) => setItems((prev) => prev.filter((i) => getKey(i) !== id));
  const clearCart = () => setItems([]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.qty * i.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        changeQty,
        removeFromCart,
        clearCart,
        count,
        subtotal,
        drawerOpen,
        setDrawerOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
