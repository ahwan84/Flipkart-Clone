"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [wishlist, setWishlist] = useState([]);

  const fetchWishlist = async (token) => {
    try {
      const { data } = await axios.get('http://localhost:5001/api/users/wishlist', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWishlist(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('userInfo');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      fetchWishlist(parsedUser.token);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await axios.post('http://localhost:5001/api/users/login', { email, password });
    setUser(data);
    localStorage.setItem('userInfo', JSON.stringify(data));
    fetchWishlist(data.token);
  };

  const logout = () => {
    setUser(null);
    setWishlist([]);
    localStorage.removeItem('userInfo');
    localStorage.removeItem('cartItems'); // Clear cart on logout as requested
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('userInfo', JSON.stringify(userData));
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      alert("Please login to add to wishlist!");
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post(`http://localhost:5001/api/users/wishlist/${productId}`, {}, config);
      setWishlist(data);
      const isNowLiked = data.some(item => (typeof item === 'string' ? item === productId : item._id === productId));
      toast.success(isNowLiked ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (err) { 
      console.error(err); 
      toast.error(err.response?.data?.message || 'Error updating wishlist');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, wishlist, toggleWishlist, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
