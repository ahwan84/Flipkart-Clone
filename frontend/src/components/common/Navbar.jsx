"use client";
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ShoppingCart, ChevronDown, User, LogIn, LogOut, Package, Heart } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

const Navbar = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const router = useRouter();
  const { user, logout } = useAuth();
  const { cartItems } = useCart();

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchTerm.length > 1) {
        try {
          const { data } = await axios.get(`http://localhost:5001/api/products/autocomplete?keyword=${searchTerm}`);
          setSuggestions(data);
        } catch (error) {
          console.error(error);
        }
      } else {
        setSuggestions([]);
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/products?keyword=${searchTerm}`);
      setSuggestions([]);
    }
  };

  return (
    <header className="bg-primary sticky top-0 z-50 py-3 shadow-md">
      <div className="shopee-container flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex flex-col items-start leading-none group transition-opacity hover:opacity-90">
          <span className="text-white text-xl font-bold italic tracking-tight translate-y-1">Flipkart</span>
          <div className="flex items-center text-flipkart-yellow text-[11px] font-medium italic self-end -translate-y-1 gap-0.5">
            <span>Explore</span> <span className="font-bold flex items-center gap-0.5 italic-none text-white">Plus <Image src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/plus_aef861.png" alt="plus" width={10} height={10} className="w-2.5 h-2.5" /></span>
          </div>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-[600px] relative">
          <form onSubmit={handleSearch} className="bg-white flex items-center rounded-sm shadow-[0_2px_4px_0_rgba(0,0,0,0.23)]">
            <input
              type="text"
              placeholder="Search for products, brands and more"
              className="w-full px-4 py-2.5 text-sm focus:outline-none rounded-l-sm text-black placeholder-gray-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="px-4 text-primary bg-white hover:bg-gray-50 transition-colors py-2.5">
              <Search size={20} />
            </button>
          </form>
          
          {/* Autocomplete suggestions */}
          {suggestions.length > 0 && (
            <div className="absolute top-full left-0 w-full bg-white mt-1 shadow-2xl rounded-sm border border-gray-100 overflow-hidden py-1">
               {suggestions.map((item) => (
                  <div 
                    key={item._id}
                    onClick={() => {
                        setSearchTerm(item.name);
                        router.push(`/products?keyword=${item.name}`);
                        setSuggestions([]);
                    }}
                    className="px-4 py-2.5 hover:bg-bg-gray cursor-pointer text-sm flex items-center gap-3 group"
                  >
                     <Search size={14} className="text-gray-400 group-hover:text-primary" />
                     <span className="text-gray-700">{item.name} <span className="text-primary text-xs ml-2 font-medium">in {item.category}</span></span>
                  </div>
               ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-8 text-white font-semibold">
          <div className="relative group py-2">
            <button className="flex items-center gap-1 hover:text-gray-200 transition-colors">
              <User size={18} />
              <span>{user ? user.name : 'Login'}</span>
              <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />
            </button>
            
            {/* Transparent bridge to prevent dropdown from closing when moving mouse */}
            <div className="absolute top-full left-0 w-full h-4 bg-transparent"></div>

            {/* Dropdown content */}
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 absolute top-[calc(100%+8px)] right-0 w-60 bg-white text-black shadow-2xl rounded-sm transition-all duration-200 z-[60] border border-gray-100">
               {/* Arrow */}
               <div className="absolute -top-2 right-10 w-4 h-4 bg-white rotate-45 border-l border-t border-gray-100"></div>
               
               <div className="relative bg-white z-10">
                  {!user && (
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white">
                       <span className="text-sm font-bold">New customer?</span>
                       <Link href="/signup" className="text-primary text-sm font-bold hover:underline">Sign Up</Link>
                    </div>
                  )}
                  <nav className="py-1 bg-white">
                     {(user?.role === 'admin' || user?.role === 'seller') && (
                        <Link href="/admin" className="flex items-center gap-3 px-4 py-3 hover:bg-bg-gray text-sm transition-colors border-b border-gray-50">
                           <Package size={16} className="text-primary" /> {user?.role === 'admin' ? 'Admin Dashboard' : 'Seller Dashboard'}
                        </Link>
                     )}
                     <Link href="/profile" className="flex items-center gap-3 px-4 py-3 hover:bg-bg-gray text-sm transition-colors border-b border-gray-50">
                        <User size={16} className="text-primary" /> My Profile
                     </Link>
                     <Link href="/wishlist" className="flex items-center gap-3 px-4 py-3 hover:bg-bg-gray text-sm transition-colors border-b border-gray-50">
                        <Heart size={16} className="text-primary" /> Wishlist
                     </Link>
                     <Link href="/orders" className="flex items-center gap-3 px-4 py-3 hover:bg-bg-gray text-sm transition-colors border-b border-gray-50">
                        <ShoppingCart size={16} className="text-primary" /> Orders
                     </Link>
                     {user ? (
                        <button 
                          onClick={logout}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bg-gray text-sm transition-colors text-left"
                        >
                           <LogOut size={16} className="text-primary" /> Logout
                        </button>
                     ) : (
                        <Link href="/login?role=user" className="flex items-center gap-3 px-4 py-3 hover:bg-bg-gray text-sm transition-colors">
                           <LogIn size={16} className="text-primary" /> Login
                        </Link>
                     )}
                  </nav>
               </div>
            </div>
          </div>

          <Link href="/login?role=seller" className="hidden lg:block hover:text-gray-200 transition-colors">
            Become a Seller
          </Link>

          <Link href="/cart" className="flex items-center gap-2 hover:text-gray-200">
            <div className="relative">
              <ShoppingCart size={20} />
              {/* Badge */}
              <span className="absolute -top-2 -right-2 bg-secondary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                {cartItems.length}
              </span>
            </div>
            <span>Cart</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
