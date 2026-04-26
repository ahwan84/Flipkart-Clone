"use client";
import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft, Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const ProductRow = ({ title, products }) => {
  const scrollRef = useRef(null);
  const [mounted, setMounted] = React.useState(false);
  const { wishlist, toggleWishlist } = useAuth();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const formatPrice = (price) => {
    return mounted ? price.toLocaleString('en-IN') : price.toString();
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const getImageUrl = (url) => {
    if (!url) return url;
    const normalizedUrl = url.replace(/\\/g, '/');
    return normalizedUrl.startsWith('/uploads/') ? `http://localhost:5001${normalizedUrl}` : url;
  };

  if(!products || products.length === 0) return null;

  return (
    <div className="bg-white shadow-sm my-4 overflow-hidden relative">
      {title && (
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          <button className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-sm shadow-sm hover:shadow-md transition-shadow">
            VIEW ALL
          </button>
        </div>
      )}

      <div className="relative group">
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-6 rounded-r-md shadow-xl border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronLeft size={24} />
        </button>
        
        <div 
          ref={scrollRef}
          className="flex gap-4 p-4 overflow-x-auto horizontal-scrollbar scroll-smooth"
        >
          {products.map((product) => {
            const isLiked = wishlist?.some(item => (typeof item === 'string' ? item === product._id : item._id === product._id));
            
            return (
              <div key={product._id} className="relative flex-none w-[200px] flex flex-col group p-2 hover:bg-gray-50 transition-all rounded-sm">
                <button 
                  onClick={(e) => { e.preventDefault(); toggleWishlist(product._id); }}
                  className="absolute top-4 right-4 z-20 p-1.5 bg-white shadow-sm rounded-full hover:scale-110 transition-transform"
                >
                  <Heart size={16} className={isLiked ? "fill-red-500 text-red-500" : "text-gray-400"} />
                </button>
                <Link 
                  href={`/product/${product._id}`} 
                  target="_blank"
                  className="flex flex-col items-center cursor-pointer w-full"
                >
                  <div className="relative w-full h-[180px] mb-3 overflow-hidden bg-white">
                <Image 
                  src={getImageUrl(product.image || (product.images && product.images[0])) || '/placeholder.png'} 
                  alt={product.name}
                  fill
                  className="object-contain p-2 group-hover:scale-110 transition-transform duration-300"
                  unoptimized={true}
                />
              </div>
              <h3 className="text-sm font-semibold text-gray-800 text-center line-clamp-1 group-hover:text-primary transition-colors">
                {product.name}
              </h3>
              <p className="text-green-600 text-sm font-bold mt-1">
                From ₹{formatPrice(product.price)}
              </p>
              <p className="text-gray-500 text-sm">{product.brand}</p>
            </Link>
              </div>
            );
          })}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 p-6 rounded-l-md shadow-xl border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
};

export default ProductRow;
