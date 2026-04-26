"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, Package, CheckCircle } from 'lucide-react';

const OrdersPage = () => {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (user) {
        try {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const { data } = await axios.get('http://localhost:5001/api/orders/myorders', config);
          setOrders(data);
        } catch (error) {
          console.error('Error fetching orders:', error);
        } finally {
          setLoading(false);
        }
      } else if (!authLoading) {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user, authLoading]);

  const formatPrice = (price) => {
    return price?.toLocaleString('en-IN') || '0';
  };

  const getImageUrl = (url) => {
    if (!url) return url;
    const normalizedUrl = url.replace(/\\/g, '/');
    return normalizedUrl.startsWith('/uploads/') ? `http://localhost:5001${normalizedUrl}` : url;
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading orders...</div>;
  if (!user) return <div className="min-h-screen flex items-center justify-center font-bold">Please login to view orders.</div>;

  return (
    <div className="bg-[#f1f3f6] min-h-screen py-8">
      <div className="shopee-container max-w-5xl">
        <h1 className="text-xl font-bold mb-6">My Orders ({orders.length})</h1>

        {orders.length === 0 ? (
          <div className="bg-white p-20 text-center rounded-sm shadow-sm">
             <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingBag size={40} className="text-gray-300" />
             </div>
             <h2 className="text-xl font-bold mb-2">No Orders Found</h2>
             <p className="text-gray-500 mb-8">You haven't placed any orders yet.</p>
             <Link href="/" className="bg-primary text-white px-10 py-3 rounded-sm font-bold uppercase shadow hover:shadow-lg transition-all">Shop Now</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((order) => (
              <div key={order._id} className="bg-white border border-gray-100 rounded-sm shadow-sm hover:shadow-md transition-shadow">
                 <div className="p-4 border-b border-gray-50 bg-gray-50/50 flex flex-wrap justify-between items-center text-xs text-gray-500 gap-4">
                    <div>Order <span className="font-bold text-gray-800">#{order._id}</span> Placed on {new Date(order.createdAt).toLocaleDateString()}</div>
                    <div className="flex gap-4 items-center">
                       <span>Total Amount: <span className="font-bold text-gray-800">₹{formatPrice(order.totalPrice)}</span></span>
                       <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${order.isPaid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {order.isPaid ? 'Paid' : 'Unpaid'}
                       </span>
                    </div>
                 </div>
                 
                 <div className="divide-y divide-gray-50">
                    {order.orderItems.map((item, idx) => (
                       <div key={idx} className="p-4 flex gap-6">
                          <div className="w-20 h-20 relative border border-gray-100 rounded-sm p-1 flex-shrink-0">
                             <Image src={getImageUrl(item.image)} alt={item.name} fill className="object-contain" unoptimized={true} />
                          </div>
                          <div className="flex-1">
                             <h3 className="font-medium hover:text-primary transition-colors line-clamp-1">{item.name}</h3>
                             <p className="text-sm text-gray-500 mt-1">Qty: {item.qty} • ₹{formatPrice(item.price)} each</p>
                             
                             <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-2">
                                <div className="flex items-center gap-1.5 text-xs">
                                   <div className={`w-2 h-2 rounded-full ${order.isDelivered ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                                   <span className="font-bold text-gray-700">{order.isDelivered ? 'Delivered' : 'Ordered'}</span>
                                </div>
                                {order.isPaid && (
                                   <div className="text-xs text-gray-500 flex items-center gap-1">
                                      <CheckCircle size={12} className="text-green-600" />
                                      <span>Payment Successful</span>
                                   </div>
                                )}
                                {!order.isPaid && (
                                   <div className="text-xs text-gray-500 flex items-center gap-1 font-medium">
                                      <Package size={12} className="text-primary" />
                                      <span>Method: {order.paymentMethod}</span>
                                   </div>
                                )}
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
