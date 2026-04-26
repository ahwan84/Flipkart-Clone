"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { User, MapPin, Plus, Trash2, Edit2 } from 'lucide-react';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [newAddress, setNewAddress] = useState({
    street: '',
    city: '',
    state: '',
    pinCode: '',
    phoneNumber: '',
  });

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setAddresses(user.addresses || []);
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.put('http://localhost:5001/api/users/profile', { name, email, password }, config);
      updateUser({ ...data, token: user.token }); // Keep the current token
      toast.success('Profile updated successfully!');
      setPassword('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating profile');
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    let updatedAddresses = [...addresses];
    if (editingIndex > -1) {
      updatedAddresses[editingIndex] = newAddress;
    } else {
      updatedAddresses.push(newAddress);
    }

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.put('http://localhost:5001/api/users/profile', { addresses: updatedAddresses }, config);
      updateUser({ ...data, token: user.token });
      setAddresses(data.addresses);
      setIsEditingAddress(false);
      setEditingIndex(-1);
      setNewAddress({ street: '', city: '', state: '', pinCode: '', phoneNumber: '' });
      toast.success('Addresses updated!');
    } catch (error) {
      toast.error('Error saving address');
    }
  };

  const handleDeleteAddress = async (index) => {
    const updatedAddresses = addresses.filter((_, i) => i !== index);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.put('http://localhost:5001/api/users/profile', { addresses: updatedAddresses }, config);
      updateUser({ ...data, token: user.token });
      setAddresses(data.addresses);
      toast.success('Address removed');
    } catch (error) {
      toast.error('Error removing address');
    }
  };

  if (!user) return <div className="p-10 text-center">Please login to view profile.</div>;

  return (
    <div className="bg-[#f1f3f6] min-h-screen py-8">
      <div className="shopee-container flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full md:w-1/4 flex flex-col gap-4">
          <div className="bg-white p-4 flex items-center gap-4 shadow-sm rounded-sm">
             <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-primary font-bold uppercase">
                {user.name.charAt(0)}
             </div>
             <div>
                <p className="text-xs text-gray-500">Hello,</p>
                <p className="font-bold">{user.name}</p>
             </div>
          </div>
          
          <div className="bg-white shadow-sm rounded-sm overflow-hidden">
             <button 
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-blue-50 transition-colors ${activeTab === 'profile' ? 'bg-blue-50 text-primary font-bold' : 'text-gray-600'}`}
             >
                <User size={20} /> My Profile
             </button>
             <button 
                onClick={() => setActiveTab('addresses')}
                className={`w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-blue-50 transition-colors ${activeTab === 'addresses' ? 'bg-blue-50 text-primary font-bold' : 'text-gray-600'}`}
             >
                <MapPin size={20} /> Manage Addresses
             </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white p-8 shadow-sm rounded-sm min-h-[500px]">
           {activeTab === 'profile' && (
              <div>
                 <h2 className="text-xl font-bold mb-6">Personal Information</h2>
                 <form onSubmit={handleUpdateProfile} className="max-w-md space-y-4">
                    <div>
                       <label className="block text-sm text-gray-500 mb-1">Full Name</label>
                       <input 
                         type="text" 
                         value={name} 
                         onChange={(e) => setName(e.target.value)}
                         className="w-full p-3 border border-gray-200 rounded-sm focus:outline-primary"
                         required
                       />
                    </div>
                    <div>
                       <label className="block text-sm text-gray-500 mb-1">Email Address</label>
                       <input 
                         type="email" 
                         value={email} 
                         onChange={(e) => setEmail(e.target.value)}
                         className="w-full p-3 border border-gray-200 rounded-sm focus:outline-primary bg-gray-50"
                         readOnly
                       />
                    </div>
                    <div>
                       <label className="block text-sm text-gray-500 mb-1">New Password (leave blank to keep current)</label>
                       <input 
                         type="password" 
                         value={password} 
                         onChange={(e) => setPassword(e.target.value)}
                         className="w-full p-3 border border-gray-200 rounded-sm focus:outline-primary"
                       />
                    </div>
                    <button type="submit" className="bg-primary text-white px-8 py-3 font-bold rounded-sm shadow hover:bg-blue-600 transition-all uppercase">
                       Update Profile
                    </button>
                 </form>
              </div>
           )}

           {activeTab === 'addresses' && (
              <div>
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold">Manage Addresses</h2>
                    {!isEditingAddress && (
                       <button 
                         onClick={() => { setIsEditingAddress(true); setEditingIndex(-1); }}
                         className="flex items-center gap-2 text-primary font-bold border border-gray-200 px-4 py-2 hover:bg-gray-50 transition-all rounded-sm uppercase text-sm"
                       >
                          <Plus size={16} /> Add New Address
                       </button>
                    )}
                 </div>

                 {isEditingAddress && (
                    <div className="bg-gray-50 p-6 rounded-sm mb-8 border border-gray-200">
                       <h3 className="font-bold mb-4">{editingIndex > -1 ? 'Edit Address' : 'New Address'}</h3>
                       <form onSubmit={handleSaveAddress} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input 
                            placeholder="Street / Area" 
                            className="p-3 border border-gray-200 focus:outline-primary col-span-2" 
                            value={newAddress.street}
                            onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                            required
                          />
                          <input 
                            placeholder="City" 
                            className="p-3 border border-gray-200 focus:outline-primary" 
                            value={newAddress.city}
                            onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                            required
                          />
                          <input 
                            placeholder="State" 
                            className="p-3 border border-gray-200 focus:outline-primary" 
                            value={newAddress.state}
                            onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                            required
                          />
                          <input 
                            placeholder="Pin Code" 
                            className="p-3 border border-gray-200 focus:outline-primary" 
                            value={newAddress.pinCode}
                            onChange={(e) => setNewAddress({...newAddress, pinCode: e.target.value})}
                            required
                          />
                          <input 
                            placeholder="Phone Number" 
                            className="p-3 border border-gray-200 focus:outline-primary" 
                            value={newAddress.phoneNumber}
                            onChange={(e) => setNewAddress({...newAddress, phoneNumber: e.target.value})}
                            required
                          />
                          <div className="col-span-2 flex gap-4 mt-2">
                             <button type="submit" className="bg-primary text-white px-8 py-3 font-bold rounded-sm shadow uppercase">Save</button>
                             <button type="button" onClick={() => setIsEditingAddress(false)} className="px-8 py-3 font-bold text-gray-500 uppercase">Cancel</button>
                          </div>
                       </form>
                    </div>
                 )}

                 <div className="space-y-4">
                    {addresses.length === 0 ? (
                       <p className="text-gray-500 italic">No addresses saved yet.</p>
                    ) : (
                       addresses.map((addr, i) => (
                          <div key={i} className="p-6 border border-gray-100 rounded-sm group hover:shadow-md transition-all relative">
                             <div className="flex justify-between items-start">
                                <div>
                                   <p className="font-bold">{user.name}</p>
                                   <p className="text-sm mt-1">{addr.street}, {addr.city}, {addr.state} - <span className="font-bold">{addr.pinCode}</span></p>
                                   <p className="text-sm mt-1">Phone: {addr.phoneNumber}</p>
                                </div>
                                <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                   <button 
                                     onClick={() => { setEditingIndex(i); setNewAddress(addr); setIsEditingAddress(true); }}
                                     className="text-primary hover:bg-blue-50 p-2 rounded-full transition-colors"
                                   >
                                      <Edit2 size={18} />
                                   </button>
                                   <button 
                                     onClick={() => handleDeleteAddress(i)}
                                     className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors"
                                   >
                                      <Trash2 size={18} />
                                   </button>
                                </div>
                             </div>
                          </div>
                       ))
                    )}
                 </div>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
