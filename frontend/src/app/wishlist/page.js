"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import { toast } from 'react-hot-toast';

const WishlistPage = () => {
  const { user, wishlist, toggleWishlist, loading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!loading && !user) {
      router.push('/login?role=user');
    }
  }, [user, loading, router]);

  const formatPrice = (price) => {
    return mounted && price ? price.toLocaleString('en-IN') : (price || 0).toString();
  };

  const getImageUrl = (url) => {
    if (!url) return url;
    const normalizedUrl = url.replace(/\\/g, '/');
    return normalizedUrl.startsWith('/uploads/') ? `http://localhost:5001${normalizedUrl}` : url;
  };

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center bg-[#f1f3f6]">Loading...</div>;
  }

  // Handle case where wishlist hasn't populated yet, or is empty
  const hasWishlistItems = wishlist && wishlist.length > 0;

  return (
    <div className="bg-[#f1f3f6] min-h-screen py-8">
      <div className="shopee-container flex flex-col md:flex-row gap-6">
        
        {/* Sidebar - Optional Profile Links */}
        <div className="hidden md:flex flex-col w-64 gap-4">
          <div className="bg-white shadow-sm p-4 rounded-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-primary font-bold text-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs text-gray-500">Hello,</p>
              <p className="font-bold">{user.name}</p>
            </div>
          </div>
          <div className="bg-white shadow-sm rounded-sm overflow-hidden text-sm">
            <div className="p-4 border-b border-gray-100 font-bold text-gray-500 uppercase flex items-center gap-3">
              <Heart size={18} className="text-primary" /> My Stuff
            </div>
            <Link href="/wishlist" className="block p-4 text-primary font-bold bg-blue-50/50">
              My Wishlist ({wishlist?.length || 0})
            </Link>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-white shadow-sm rounded-sm">
          <div className="p-4 sm:p-6 border-b border-gray-100">
            <h1 className="text-xl font-bold">My Wishlist ({wishlist?.length || 0})</h1>
          </div>

          <div className="divide-y divide-gray-100">
            {!hasWishlistItems ? (
              <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="w-40 h-40 mb-6 bg-blue-50 rounded-full flex items-center justify-center">
                  <Heart size={80} className="text-blue-200" />
                </div>
                <h2 className="text-xl font-bold mb-2">Empty Wishlist</h2>
                <p className="text-gray-500 mb-6 max-w-sm">You have no items in your wishlist. Start adding items you want to buy later.</p>
                <Link href="/" className="bg-primary text-white px-8 py-3 rounded-sm font-bold shadow hover:shadow-lg transition-all uppercase">
                  Discover Products
                </Link>
              </div>
            ) : (
              wishlist.map((item) => {
                // Determine if item is populated object or just an ID
                // If it's just an ID (not populated properly from backend cache), we show a placeholder or handle it.
                // Our getWishlist properly populates it, but toggleWishlist returns just the IDs!
                // To avoid breaking when it's just an ID, we'll gracefully handle it.
                if (typeof item === 'string') {
                   // A temporary fallback if toggleWishlist updated state with string IDs
                   return (
                     <div key={item} className="p-6 flex items-center justify-between">
                       <p className="text-gray-500 text-sm">Loading item details... Refresh page to view.</p>
                     </div>
                   );
                }

                return (
                  <div key={item._id} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-6 group hover:bg-gray-50 transition-colors relative">
                    <Link href={`/product/${item._id}`} className="w-full sm:w-32 h-32 relative bg-white border border-gray-100 rounded-sm p-2 flex-shrink-0 cursor-pointer">
                      <Image 
                        src={getImageUrl(item.image) || (item.images && getImageUrl(item.images[0])) || '/placeholder.png'} 
                        alt={item.name} 
                        fill 
                        className="object-contain p-2"
                        unoptimized={true}
                      />
                    </Link>
                    
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <Link href={`/product/${item._id}`} className="text-lg hover:text-primary hover:underline font-medium line-clamp-1 cursor-pointer">
                          {item.name}
                        </Link>
                        <p className="text-gray-500 text-sm mt-1">{item.brand || 'Generic'} • {item.category}</p>
                        <div className="flex items-center gap-4 mt-3">
                          <span className="text-2xl font-bold">₹{formatPrice(item.price)}</span>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        toggleWishlist(item._id);
                        toast.success("Removed from wishlist");
                      }}
                      className="absolute top-6 right-6 text-gray-300 hover:text-red-500 transition-colors p-2"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;
