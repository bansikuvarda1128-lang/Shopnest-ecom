import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const STORAGE_KEY = 'shopnest_cart';

function loadCart() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, qty = 1, selectedSize = '') => {
    setCartItems((prev) => {
      const productQty = prev
        .filter((i) => i._id === product._id)
        .reduce((sum, item) => sum + item.qty, 0);
      const qtyToAdd = Math.min(qty, product.stock - productQty);
      if (qtyToAdd < 1) return prev;

      const existing = prev.find((i) => i._id === product._id && (i.selectedSize || '') === selectedSize);
      if (existing) {
        return prev.map((i) =>
          i._id === product._id && (i.selectedSize || '') === selectedSize
            ? { ...i, qty: i.qty + qtyToAdd }
            : i
        );
      }
      return [...prev, { ...product, qty: qtyToAdd, selectedSize }];
    });
  };

  const removeFromCart = (productId, selectedSize = '') => {
    setCartItems((prev) => prev.filter((i) => i._id !== productId || (i.selectedSize || '') !== selectedSize));
  };

  const updateQty = (productId, qty, selectedSize = '') => {
    if (qty < 1) return removeFromCart(productId, selectedSize);
    setCartItems((prev) => {
      const item = prev.find((i) => i._id === productId && (i.selectedSize || '') === selectedSize);
      if (!item) return prev;
      const otherQty = prev
        .filter((i) => i._id === productId && (i.selectedSize || '') !== selectedSize)
        .reduce((sum, cartItem) => sum + cartItem.qty, 0);
      const maxQty = item.stock - otherQty;
      if (maxQty < 1) return prev.filter((i) => i !== item);
      return prev.map((i) =>
        i === item ? { ...i, qty: Math.min(qty, maxQty) } : i
      );
    });
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart, cartCount, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
