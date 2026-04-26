"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

import { toast } from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('cartItems');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  const addToCart = (product, qty = 1) => {
    const itemExists = cartItems.find((x) => x._id === product._id);
    const currentQty = itemExists ? itemExists.qty : 0;
    const nextQty = currentQty + qty;

    // Stock check — countInStock must be a real number for real products
    const stock = product.countInStock;
    if (stock != null && stock !== undefined) {
      if (nextQty > stock) {
        toast.error(`Only ${stock} item(s) available in stock`);
        return false;
      }
    }

    if (itemExists) {
      setCartItems(cartItems.map((x) => x._id === product._id ? { ...x, qty: nextQty } : x));
    } else {
      setCartItems([...cartItems, { ...product, qty }]);
    }
    toast.success('Added to cart!');
    return true;
  };

  const removeFromCart = (id) => {
    setCartItems(cartItems.filter((x) => x._id !== id));
  };

  const updateQty = (id, newQty) => {
    const item = cartItems.find(x => x._id === id);
    if (!item) return;
    
    if (newQty > item.countInStock) {
      toast.error(`Only ${item.countInStock} items available`);
      return;
    }
    
    if (newQty < 1) return;
    setCartItems(cartItems.map((x) => x._id === id ? { ...x, qty: newQty } : x));
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cartItems');
  };

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
