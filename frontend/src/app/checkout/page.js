"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ShieldCheck, Truck, CreditCard, Banknote } from 'lucide-react';

const CheckoutPage = () => {
  const { user, updateUser } = useAuth();
  const { cartItems, clearCart } = useCart();
  const router = useRouter();
  
  const [address, setAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ street: '', city: '', state: '', pinCode: '', phoneNumber: '' });

  useEffect(() => {
    if (cartItems.length === 0) {
      router.push('/cart');
    }
    if (user && user.addresses && user.addresses.length > 0 && !address) {
      setAddress(user.addresses[0]);
    }
  }, [cartItems, user, router, address]);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const updatedAddresses = [...(user.addresses || []), { ...newAddress }];
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.put('http://localhost:5001/api/users/profile', { addresses: updatedAddresses }, config);
      updateUser(data);
      setAddress(data.addresses[data.addresses.length - 1]);
      setShowAddForm(false);
      setNewAddress({ street: '', city: '', state: '', pinCode: '', phoneNumber: '' });
      toast.success('Address saved!');
    } catch (err) {
      toast.error('Failed to save address');
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice = subtotal > 1000 ? 0 : 40;
  const totalPrice = subtotal + shippingPrice;

  const handlePlaceOrder = async () => {
    if (!address) {
      toast.error('Please add a delivery address in your profile');
      return;
    }

    setIsProcessing(true);
    try {
      const orderData = {
        orderItems: cartItems.map(item => ({
          name: item.name,
          qty: item.qty,
          image: item.images?.[0] || item.image,
          price: item.price,
          product: item._id
        })),
        shippingAddress: address,
        paymentMethod,
        itemsPrice: subtotal,
        shippingPrice,
        totalPrice
      };

      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post('http://localhost:5001/api/orders', orderData, config);
      
      toast.success('Order placed successfully!');
      clearCart();
      router.push(`/orders`); // Redirect to orders page
    } catch (error) {
      toast.error('Failed to place order');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!user) return <div className="p-10 text-center">Please login to checkout.</div>;

  return (
    <div className="bg-[#f1f3f6] min-h-screen py-8">
      <div className="shopee-container flex flex-col md:flex-row gap-6">
        {/* Left: Checkout Steps */}
        <div className="flex-1 flex flex-col gap-4">
           {/* Step 1: Login info */}
           <div className="bg-white p-4 shadow-sm rounded-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                 <span className="bg-bg-gray text-primary w-6 h-6 flex items-center justify-center font-bold text-xs">1</span>
                 <span className="uppercase text-gray-500 font-bold text-sm">Login</span>
                 <span className="text-sm font-bold ml-4">{user.name} ({user.email})</span>
              </div>
           </div>

           {/* Step 2: Delivery Address */}
           <div className="bg-white shadow-sm rounded-sm overflow-hidden border border-gray-100">
              <div className="p-4 bg-primary text-white flex items-center gap-4">
                 <span className="bg-white text-primary w-6 h-6 flex items-center justify-center font-bold text-xs">2</span>
                 <span className="uppercase font-bold text-sm">Delivery Address</span>
              </div>
              <div className="p-6">
                 {user.addresses && user.addresses.length > 0 ? (
                    <div className="space-y-4">
                       {user.addresses.map((addr, i) => (
                          <label key={i} className={`flex gap-4 p-4 border rounded-sm cursor-pointer hover:bg-gray-50 transition-all ${address?._id === addr._id ? 'border-primary bg-blue-50/30' : 'border-gray-100'}`}>
                             <input 
                               type="radio" 
                               name="address" 
                               checked={address?._id === addr._id}
                               onChange={() => setAddress(addr)}
                               className="mt-1"
                             />
                             <div className="text-sm w-full">
                                <div className="flex justify-between">
                                   <p className="font-bold">{user.name} <span className="ml-4 font-normal bg-gray-100 px-2 py-0.5 rounded-sm text-[10px] uppercase">Home</span></p>
                                   <p className="font-bold">{addr.phoneNumber}</p>
                                </div>
                                <p className="mt-2 text-gray-600">{addr.street}, {addr.city}, {addr.state} - <span className="font-bold">{addr.pinCode}</span></p>
                                {address?._id === addr._id && (
                                   <button className="mt-4 bg-[#fb641b] text-white px-8 py-2.5 font-bold uppercase text-xs shadow-sm rounded-sm">Deliver Here</button>
                                )}
                             </div>
                          </label>
                       ))}
                                               <button 
                          onClick={() => setShowAddForm(!showAddForm)} 
                          className="mt-2 text-primary font-bold text-sm flex items-center gap-2 hover:underline"
                        >
                           {showAddForm ? '✕ Cancel' : '+ Add a new address'}
                        </button>

                        {showAddForm && (
                           <form onSubmit={handleAddAddress} className="mt-4 p-4 border border-dashed border-gray-300 bg-gray-50 rounded-sm space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                 <input 
                                   required 
                                   placeholder="Street Address" 
                                   className="p-2.5 border text-sm focus:outline-primary col-span-2" 
                                   value={newAddress.street}
                                   onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                                 />
                                 <input 
                                   required 
                                   placeholder="City" 
                                   className="p-2.5 border text-sm focus:outline-primary" 
                                   value={newAddress.city}
                                   onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                                 />
                                 <input 
                                   required 
                                   placeholder="State" 
                                   className="p-2.5 border text-sm focus:outline-primary" 
                                   value={newAddress.state}
                                   onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                                 />
                                 <input 
                                   required 
                                   placeholder="Pincode" 
                                   className="p-2.5 border text-sm focus:outline-primary" 
                                   value={newAddress.pinCode}
                                   onChange={(e) => setNewAddress({...newAddress, pinCode: e.target.value})}
                                 />
                                 <input 
                                   required 
                                   placeholder="Phone Number" 
                                   className="p-2.5 border text-sm focus:outline-primary" 
                                   value={newAddress.phoneNumber}
                                   onChange={(e) => setNewAddress({...newAddress, phoneNumber: e.target.value})}
                                 />
                              </div>
                              <button type="submit" className="w-full bg-primary text-white py-2.5 font-bold uppercase text-xs rounded-sm shadow-sm hover:shadow-md transition-all">Save & Deliver Here</button>
                           </form>
                        )}
                    </div>
                 ) : (
                    <div className="text-center py-6">
                       <p className="text-gray-500 mb-4 font-medium">No addresses found in your profile.</p>
                                               {!showAddForm ? (
                           <button onClick={() => setShowAddForm(true)} className="bg-primary text-white px-8 py-2.5 font-bold uppercase text-sm shadow hover:bg-blue-600 transition-all rounded-sm">Add Address</button>
                        ) : (
                           <form onSubmit={handleAddAddress} className="max-w-md mx-auto p-4 border border-dashed border-gray-300 bg-gray-50 rounded-sm space-y-3 text-left">
                              <div className="grid grid-cols-2 gap-3">
                                 <input required placeholder="Street Address" className="p-2.5 border text-sm focus:outline-primary col-span-2" value={newAddress.street} onChange={(e) => setNewAddress({...newAddress, street: e.target.value})} />
                                 <input required placeholder="City" className="p-2.5 border text-sm focus:outline-primary" value={newAddress.city} onChange={(e) => setNewAddress({...newAddress, city: e.target.value})} />
                                 <input required placeholder="State" className="p-2.5 border text-sm focus:outline-primary" value={newAddress.state} onChange={(e) => setNewAddress({...newAddress, state: e.target.value})} />
                                 <input required placeholder="Pincode" className="p-2.5 border text-sm focus:outline-primary" value={newAddress.pinCode} onChange={(e) => setNewAddress({...newAddress, pinCode: e.target.value})} />
                                 <input required placeholder="Phone Number" className="p-2.5 border text-sm focus:outline-primary" value={newAddress.phoneNumber} onChange={(e) => setNewAddress({...newAddress, phoneNumber: e.target.value})} />
                              </div>
                              <div className="flex gap-2">
                                 <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 bg-gray-200 text-gray-700 py-2.5 font-bold uppercase text-xs rounded-sm">Cancel</button>
                                 <button type="submit" className="flex-[2] bg-primary text-white py-2.5 font-bold uppercase text-xs rounded-sm shadow-sm hover:shadow-md transition-all">Save & Deliver Here</button>
                              </div>
                           </form>
                        )}
                    </div>
                 )}
              </div>
           </div>

           {/* Step 3: Payment Options */}
           <div className="bg-white shadow-sm rounded-sm overflow-hidden border border-gray-100">
              <div className="p-4 bg-primary text-white flex items-center gap-4">
                 <span className="bg-white text-primary w-6 h-6 flex items-center justify-center font-bold text-xs">3</span>
                 <span className="uppercase font-bold text-sm">Payment Options</span>
              </div>
              <div className="p-6 space-y-4">
                 <label className={`flex items-center gap-4 p-4 border rounded-sm cursor-pointer transition-all ${paymentMethod === 'Card' ? 'border-primary bg-blue-50' : 'border-gray-100'}`}>
                    <input type="radio" checked={paymentMethod === 'Card'} onChange={() => setPaymentMethod('Card')} />
                    <CreditCard size={20} className="text-primary" />
                    <div>
                       <p className="font-bold text-sm">Credit / Debit / ATM Card</p>
                       <p className="text-xs text-gray-500">Simulated secure payment</p>
                    </div>
                 </label>
                 <label className={`flex items-center gap-4 p-4 border rounded-sm cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-primary bg-blue-50' : 'border-gray-100'}`}>
                    <input type="radio" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                    <Banknote size={20} className="text-green-600" />
                    <div>
                       <p className="font-bold text-sm">Cash on Delivery</p>
                       <p className="text-xs text-gray-500">Pay when you receive the order</p>
                    </div>
                 </label>

                 {paymentMethod === 'Card' && (
                    <div className="mt-6 p-6 border border-dashed border-gray-300 bg-gray-50 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300 rounded-sm">
                       <p className="text-sm font-bold text-gray-700">Enter Card Details (Simulated)</p>
                       <div className="grid grid-cols-2 gap-4">
                          <input placeholder="Card Number" className="p-3 border border-gray-200 focus:outline-primary col-span-2 text-sm" />
                          <input placeholder="MM / YY" className="p-3 border border-gray-200 focus:outline-primary text-sm" />
                          <input placeholder="CVV" className="p-3 border border-gray-200 focus:outline-primary text-sm" />
                       </div>
                    </div>
                 )}

                 <div className="flex justify-end mt-8 border-t border-gray-100 pt-6">
                    <button 
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      className="bg-[#fb641b] text-white px-12 py-3.5 font-bold rounded-sm shadow hover:shadow-lg transition-all uppercase tracking-wide disabled:opacity-50"
                    >
                       {isProcessing ? 'Processing...' : 'Confirm Order'}
                    </button>
                 </div>
              </div>
           </div>
        </div>

        {/* Right: Price Details */}
        <div className="w-full md:w-[380px] flex flex-col gap-4">
           <div className="bg-white shadow-sm flex flex-col rounded-sm overflow-hidden border border-gray-100">
              <div className="p-4 border-b border-gray-100 uppercase text-gray-500 font-bold text-sm tracking-wider">
                 Price Details
              </div>
              <div className="p-4 space-y-4">
                 <div className="flex justify-between text-sm text-gray-800">
                    <span>Price ({cartItems.length} items)</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                 </div>
                 <div className="flex justify-between text-sm border-b border-dashed border-gray-200 pb-4 text-gray-800">
                    <span>Delivery Charges</span>
                    <span className={shippingPrice === 0 ? 'text-green-600 font-bold' : 'text-gray-800'}>
                       {shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}
                    </span>
                 </div>
                 <div className="flex justify-between text-lg font-bold text-black pt-2">
                    <span>Total Amount</span>
                    <span>₹{totalPrice.toLocaleString('en-IN')}</span>
                 </div>
              </div>
           </div>
           
           <div className="flex items-center gap-3 p-4 text-gray-400 text-[11px] font-bold bg-transparent uppercase tracking-tight">
              <ShieldCheck size={28} className="text-gray-400 shrink-0" />
              <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
