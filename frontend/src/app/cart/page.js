"use client";
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Minus, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const CartPage = () => {
  const [isClient, setIsClient] = useState(false);
  const { cartItems, removeFromCart, updateQty } = useCart();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discount = cartItems.reduce((acc, item) => acc + ((item.originalPrice || Math.round(item.price * 1.2)) - item.price) * item.qty, 0);

  const formatPrice = (price) => {
    return isClient ? price.toLocaleString('en-IN') : price.toString();
  };

  const getImageUrl = (url) => {
    if (!url) return url;
    const normalizedUrl = url.replace(/\\/g, '/');
    return normalizedUrl.startsWith('/uploads/') ? `http://localhost:5001${normalizedUrl}` : url;
  };

  return (
    <div className="bg-[#f1f3f6] min-h-screen py-4">
      <div className="shopee-container flex flex-col md:flex-row gap-4">
        {/* Left: Cart Items */}
        <div className="flex-1 bg-white shadow-sm flex flex-col">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-20 z-20">
             <h1 className="text-lg font-bold text-black">Flipkart Cart ({cartItems.length})</h1>
             <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>Deliver to:</span> <span className="font-bold text-black">New Delhi - 110001</span>
                <button className="text-primary font-bold border border-gray-200 px-3 py-1 rounded-sm text-xs transition-colors hover:bg-gray-50">Change</button>
             </div>
          </div>

          <div className="flex-1">
            {cartItems.length === 0 ? (
               <div className="p-10 flex flex-col items-center justify-center gap-4">
                  <div className="text-gray-400 font-bold text-xl">Your cart is empty!</div>
                  <Link href="/" className="bg-primary text-white px-6 py-2 rounded-sm shadow-sm font-bold">Shop Now</Link>
               </div>
            ) : cartItems.map((item) => {
              const originalPrice = item.originalPrice || Math.round(item.price * 1.2);
              return (
              <div key={item._id} className="p-6 border-b border-gray-100 flex flex-col sm:flex-row gap-6 bg-white hover:bg-gray-50 transition-colors">
                 <div className="flex flex-col items-center gap-3">
                    <div className="relative w-28 h-28 bg-white p-2">
                       <Image src={getImageUrl(item.images?.[0] || item.image)} alt={item.name} fill className="object-contain" unoptimized />
                    </div>
                    <div className="flex items-center border border-gray-200 rounded-full py-1">
                       <button onClick={() => updateQty(item._id, item.qty - 1)} className="px-3 hover:text-primary transition-colors text-gray-500"><Minus size={14} /></button>
                       <input type="text" value={item.qty} readOnly className="w-8 text-center text-sm font-bold focus:outline-none bg-transparent" />
                       <button onClick={() => updateQty(item._id, item.qty + 1)} className="px-3 hover:text-primary transition-colors text-gray-500"><Plus size={14} /></button>
                    </div>
                 </div>
                 <div className="flex-1">
                    <h2 className="text-base text-gray-800 hover:text-primary cursor-pointer leading-snug line-clamp-2 font-medium">{item.name}</h2>
                    <p className="text-xs text-gray-500 mt-1">Seller: {item.brand || 'RetailNet'}</p>
                    <div className="flex items-center gap-2 mt-4">
                       <span className="text-gray-400 line-through text-sm font-medium">₹{formatPrice(originalPrice)}</span>
                       <span className="text-lg font-bold text-black">₹{formatPrice(item.price)}</span>
                       <span className="text-green-600 text-xs font-bold">{Math.round((originalPrice - item.price)/originalPrice*100)}% Off 1 offer applied</span>
                    </div>
                    <div className="flex gap-6 mt-8 font-bold text-sm text-gray-800">
                       <button className="uppercase hover:text-primary transition-colors">Save for later</button>
                       <button onClick={() => removeFromCart(item._id)} className="uppercase hover:text-primary transition-colors">Remove</button>
                    </div>
                 </div>
                 <div className="text-sm font-medium text-black">
                    Delivery by Sat Apr 26 | <span className="text-green-600">Free</span>
                 </div>
              </div>
            )})}
          </div>

          <div className="p-4 bg-white shadow-[0_-2px_10px_0_rgba(0,0,0,0.1)] flex justify-end sticky bottom-0 z-30">
             <Link href="/checkout" className="bg-[#fb641b] text-white px-12 py-3 font-bold rounded-sm shadow hover:shadow-lg transition-all uppercase tracking-wide">
                Place Order
             </Link>
          </div>
        </div>

        {/* Right: Price Details */}
        <div className="w-full md:w-[380px] flex flex-col gap-4">
           <div className="bg-white shadow-sm flex flex-col rounded-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100 uppercase text-gray-500 font-bold text-sm">
                 Price Details
              </div>
              <div className="p-4 space-y-4">
                 <div className="flex justify-between text-sm text-black">
                    <span>Price ({cartItems.length} items)</span>
                    <span>₹{ formatPrice(subtotal + discount) }</span>
                 </div>
                 <div className="flex justify-between text-sm">
                    <span className="text-black">Discount</span>
                    <span className="text-green-600">- ₹{formatPrice(discount)}</span>
                 </div>
                 <div className="flex justify-between text-sm border-b border-dashed border-gray-200 pb-4 text-black">
                    <span>Delivery Charges</span>
                    <span className="text-green-600">Free</span>
                 </div>
                 <div className="flex justify-between text-lg font-bold text-black">
                    <span>Total Amount</span>
                    <span>₹{formatPrice(subtotal)}</span>
                 </div>
              </div>
              <div className="p-4 bg-white border-t border-gray-100 text-green-600 font-bold text-sm">
                 You will save ₹{formatPrice(discount)} on this order
              </div>
           </div>

           <div className="flex items-center gap-3 p-4 text-gray-400 text-[11px] font-bold border-t border-gray-100 bg-transparent uppercase tracking-tight">
              <ShieldCheck size={28} className="text-gray-400 shrink-0" />
              <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
