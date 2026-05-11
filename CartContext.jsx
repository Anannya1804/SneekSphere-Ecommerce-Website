import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetcher } from '../api/fetcher';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetcher('/cart');
      const data = res.data || res;
      setCartItems(Array.isArray(data) ? data : []);
    } catch {
      setCartItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = async (product_id, size, quantity = 1) => {
    const res = await fetcher('/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id, size, quantity }),
    });
    await fetchCart();
    return res;
  };

  const updateItem = async (cartItemId, quantity) => {
    await fetcher(`/cart/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    await fetchCart();
  };

  const removeItem = async (cartItemId) => {
    await fetcher(`/cart/${cartItemId}`, { method: 'DELETE' });
    await fetchCart();
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cartItems, cartCount, cartTotal, isLoading, addItem, updateItem, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
