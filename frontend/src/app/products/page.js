"use client";
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ChevronDown, Filter } from 'lucide-react';
import axios from 'axios';

const ProductCard = ({ product }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const formatPrice = (price) => {
    return mounted ? price.toLocaleString('en-IN') : price.toString();
  };

  const getImageUrl = (url) => {
    if (!url) return url;
    const normalizedUrl = url.replace(/\\/g, '/');
    return normalizedUrl.startsWith('/uploads/') ? `http://localhost:5001${normalizedUrl}` : url;
  };

  return (
    <Link href={`/product/${product._id}`} className="bg-white p-4 flex flex-col group cursor-pointer hover:shadow-xl transition-shadow border-r border-b border-gray-100">
      <div className="relative h-48 w-full mb-4 bg-white">
        <Image 
          src={getImageUrl(product.image) || '/placeholder.png'} 
          alt={product.name} 
          fill 
          className="object-contain group-hover:scale-105 transition-transform" 
          unoptimized={true}
        />
      </div>
      <div className="flex-1">
        <h3 className="text-sm font-medium text-gray-900 group-hover:text-primary line-clamp-1 mb-1 transition-colors">{product.name}</h3>
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-flipkart-green text-white text-[11px] px-1.5 py-0.5 rounded-sm flex items-center gap-0.5 font-bold">
            {product.rating} <Star size={10} fill="white" />
          </span>
          <span className="text-gray-500 text-xs font-semibold">({product.numReviews})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">₹{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <>
              <span className="text-gray-500 line-through text-sm">₹{formatPrice(product.originalPrice)}</span>
              <span className="text-green-600 text-xs font-bold">{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% off</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
};

const SidebarFilters = () => (
  <div className="w-64 bg-white shadow-sm flex-none hidden lg:block h-fit sticky top-20">
    <div className="p-4 border-b border-gray-100">
      <h2 className="text-lg font-bold">Filters</h2>
    </div>
    
    <div className="p-4 border-b border-gray-100">
       <span className="text-xs font-bold uppercase text-gray-500">Categories</span>
       <div className="mt-2 space-y-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary">
             <input type="checkbox" className="w-4 h-4" /> Electronics
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary">
             <input type="checkbox" className="w-4 h-4" /> Fashion
          </label>
       </div>
    </div>

    <div className="p-4 border-b border-gray-100">
       <span className="text-xs font-bold uppercase text-gray-500">Price Range</span>
       <div className="mt-4">
          <input type="range" className="w-full accent-primary" />
          <div className="flex justify-between mt-2">
             <select className="border text-xs p-1 rounded"><option>Min</option></select>
             <span className="text-gray-400">to</span>
             <select className="border text-xs p-1 rounded"><option>₹30000+</option></select>
          </div>
       </div>
    </div>

    <div className="p-4 border-b border-gray-100">
       <span className="text-xs font-bold uppercase text-gray-500">Customer Ratings</span>
       <div className="mt-2 space-y-2">
          {[4, 3, 2, 1].map(r => (
            <label key={r} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary">
              <input type="checkbox" className="w-4 h-4" /> {r}★ & above
            </label>
          ))}
       </div>
    </div>
  </div>
);

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams, setSearchParams] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Get URL params for filtering
        const params = new URLSearchParams(window.location.search);
        const keyword = params.get('keyword') || '';
        const category = params.get('category') || '';
        
        const { data } = await axios.get(`http://localhost:5001/api/products?keyword=${keyword}&category=${category}`);
        setProducts(data.products);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="shopee-container py-4 flex gap-4">
      <SidebarFilters />
      
      <div className="flex-1 bg-white shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
           <div>
              <span className="text-xs text-gray-500 font-medium">Home &gt; Electronics &gt; <span className="text-black font-bold">Mobiles</span></span>
              <h1 className="text-sm font-bold mt-1">Showing 1 – 24 of 1,240 results</h1>
           </div>
           <div className="flex gap-6 text-sm font-medium border-b border-white">
              <span className="border-b-2 border-primary text-primary pb-2 cursor-pointer transition-colors">Relevance</span>
              <span className="hover:text-primary pb-2 cursor-pointer transition-colors">Popularity</span>
              <span className="hover:text-primary pb-2 cursor-pointer transition-colors">Price -- Low to High</span>
              <span className="hover:text-primary pb-2 cursor-pointer transition-colors">Price -- High to Low</span>
           </div>
        </div>

        {loading ? (
          <div className="p-10 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-l border-t border-gray-100">
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
