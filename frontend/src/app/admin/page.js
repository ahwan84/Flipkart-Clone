"use client";
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Package, Users, ShoppingBag, BarChart3, Plus, Search, Edit, Trash2, CheckCircle, Clock, X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mounted, setMounted] = useState(false);
  
  // States
  const [sellers, setSellers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [fetchingData, setFetchingData] = useState(false);

  // Add Product Form State
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', price: '', category: '', countInStock: '', description: '' });
  const [selectedFiles, setSelectedFiles] = useState([]);

  useEffect(() => {
    setMounted(true);
    if (!loading && (!user || (user.role !== 'admin' && user.role !== 'seller'))) {
      router.push('/login?role=seller');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      if (activeTab === 'sellers' && user.role === 'admin') fetchSellers();
      if (activeTab === 'products') fetchProducts();
      if (activeTab === 'dashboard' && user.role === 'seller') fetchStats();
      if (activeTab === 'orders' && user.role === 'seller') fetchOrders();
    }
  }, [activeTab, user]);

  const config = { headers: { Authorization: `Bearer ${user?.token}` } };

  // --- Fetchers ---
  const fetchSellers = async () => {
    try {
      setFetchingData(true);
      const { data } = await axios.get('http://localhost:5001/api/users/sellers', config);
      setSellers(data);
    } catch (err) { toast.error('Failed to fetch sellers'); } finally { setFetchingData(false); }
  };

  const fetchProducts = async () => {
    try {
      setFetchingData(true);
      const url = user.role === 'seller' ? `http://localhost:5001/api/products?sellerId=${user._id}` : 'http://localhost:5001/api/products';
      const { data } = await axios.get(url, config);
      setProducts(data.products || []);
    } catch (err) { toast.error('Failed to fetch products'); } finally { setFetchingData(false); }
  };

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('http://localhost:5001/api/orders/seller/stats', config);
      setStats(data);
    } catch (err) { console.error('Failed to fetch stats'); }
  };

  const fetchOrders = async () => {
    try {
      setFetchingData(true);
      const { data } = await axios.get('http://localhost:5001/api/orders/seller', config);
      setOrders(data);
    } catch (err) { toast.error('Failed to fetch orders'); } finally { setFetchingData(false); }
  };

  // --- Handlers ---
  const handleApprove = async (id, isApproved) => {
    try {
      await axios.put(`http://localhost:5001/api/users/sellers/${id}/status`, { isApproved }, config);
      toast.success(isApproved ? 'Seller Approved!' : 'Seller status updated');
      fetchSellers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`http://localhost:5001/api/products/${id}`, config);
        toast.success('Product deleted');
        fetchProducts();
      } catch (err) { toast.error('Failed to delete product'); }
    }
  };

  const handleUpdateQuantity = async (id, currentQty, amount) => {
    const newQty = currentQty + amount;
    if (newQty < 0) return;
    try {
      await axios.put(`http://localhost:5001/api/products/${id}`, { countInStock: newQty }, config);
      toast.success('Quantity updated');
      fetchProducts();
    } catch (err) { toast.error('Failed to update quantity'); }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      // 1. Upload Images
      let uploadedImages = [];
      if (selectedFiles.length > 0) {
        const formData = new FormData();
        Array.from(selectedFiles).forEach(file => formData.append('images', file));
        const uploadRes = await axios.post('http://localhost:5001/api/upload', formData, config);
        uploadedImages = uploadRes.data.images;
      }

      // 2. Create Product
      const productData = { ...productForm, images: uploadedImages };
      await axios.post('http://localhost:5001/api/products', productData, config);
      
      toast.success('Product added successfully!');
      setShowAddProduct(false);
      setProductForm({ name: '', price: '', category: '', countInStock: '', description: '' });
      setSelectedFiles([]);
      fetchProducts();
    } catch (err) {
      toast.error('Failed to add product');
    }
  };

  if (loading || !user || (user.role !== 'admin' && user.role !== 'seller')) {
    return <div className="min-h-screen flex items-center justify-center bg-[#f1f3f6]">Checking authorization...</div>;
  }

  const formatPrice = (price) => mounted && price ? price.toLocaleString('en-IN') : (price || 0).toString();

  const tabs = user.role === 'admin' 
    ? ['dashboard', 'products', 'orders', 'customers', 'sellers']
    : ['dashboard', 'products', 'orders', 'reviews'];

  // Calculate Display Stats
  const displayStats = user.role === 'seller' && stats ? [
    { label: 'Total Earnings', value: `₹${formatPrice(stats.totalEarnings)}`, icon: BarChart3, color: 'text-blue-600' },
    { label: 'Products Sold', value: stats.totalProductsSold, icon: ShoppingBag, color: 'text-orange-600' },
    { label: 'Unique Customers', value: stats.totalCustomers, icon: Users, color: 'text-green-600' },
    { label: 'Orders Received', value: stats.totalOrderQuantity, icon: Package, color: 'text-purple-600' },
  ] : [
    { label: 'Total Sales', value: '₹' + formatPrice(452900), icon: BarChart3, color: 'text-blue-600' },
    { label: 'Total Orders', value: '154', icon: ShoppingBag, color: 'text-orange-600' },
    { label: 'Customers', value: '1,240', icon: Users, color: 'text-green-600' },
    { label: 'Active Products', value: '48', icon: Package, color: 'text-purple-600' },
  ];

  return (
    <div className="bg-[#f1f3f6] min-h-screen relative">
      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-sm w-full max-w-2xl mt-20 mb-10 shadow-2xl relative">
            <button onClick={() => setShowAddProduct(false)} className="absolute right-4 top-4 text-gray-400 hover:text-black">
              <X size={24} />
            </button>
            <div className="p-6 border-b border-gray-100"><h2 className="text-xl font-bold">Add New Product</h2></div>
            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Product Name</label>
                  <input required type="text" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full border p-2 text-sm mt-1 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
                  <select required value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} className="w-full border p-2 text-sm mt-1 focus:border-primary outline-none">
                    <option value="">Select...</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                    <option value="Appliances">Appliances</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Price (₹)</label>
                  <input required type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full border p-2 text-sm mt-1 focus:border-primary outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Stock Quantity</label>
                  <input required type="number" value={productForm.countInStock} onChange={e => setProductForm({...productForm, countInStock: e.target.value})} className="w-full border p-2 text-sm mt-1 focus:border-primary outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                <textarea required rows="3" value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} className="w-full border p-2 text-sm mt-1 focus:border-primary outline-none"></textarea>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Product Images</label>
                <input required type="file" multiple accept="image/*" onChange={e => setSelectedFiles(e.target.files)} className="w-full border p-2 text-sm mt-1" />
                <p className="text-xs text-gray-400 mt-1">Upload 1 or more photos</p>
              </div>
              <div className="pt-4 flex justify-end">
                <button type="submit" className="bg-[#fb641b] text-white px-8 py-3 rounded-sm font-bold shadow uppercase hover:shadow-lg transition-all">Create Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="shopee-container py-8">
         <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <div className="w-full lg:w-64 flex flex-col gap-2">
               <div className="bg-primary text-white p-6 rounded-sm mb-4 shadow-lg overflow-hidden relative">
                  <div className="relative z-10">
                     <h2 className="font-bold text-lg">{user.role === 'admin' ? 'Admin Panel' : 'Seller Dashboard'}</h2>
                     <p className="text-xs text-white/70">Manage your store</p>
                  </div>
                  <div className="absolute -right-4 -bottom-4 text-white/10 rotate-12"><Package size={80} /></div>
               </div>
               
               {tabs.map((tab) => (
                  <button 
                    key={tab} onClick={() => setActiveTab(tab)}
                    className={`flex items-center gap-3 px-6 py-4 rounded-sm font-bold text-sm transition-all shadow-sm ${activeTab === tab ? 'bg-primary text-white shadow-md x-translate-x-2' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
                  >
                     {tab === 'dashboard' && <BarChart3 size={18} />}
                     {tab === 'products' && <Package size={18} />}
                     {tab === 'orders' && <ShoppingBag size={18} />}
                     {(tab === 'customers' || tab === 'reviews') && <Users size={18} />}
                     {tab === 'sellers' && <Users size={18} />}
                     <span className="capitalize">{tab}</span>
                  </button>
               ))}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col gap-6">
               
               {/* Stats Grid - Visible on dashboard */}
               {activeTab === 'dashboard' && (
                 <>
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {displayStats.map((stat, i) => (
                        <div key={i} className="bg-white p-6 rounded-sm shadow-sm flex items-center gap-4 group hover:shadow-md transition-shadow">
                           <div className={`p-3 rounded-full bg-gray-50 ${stat.color} group-hover:scale-110 transition-transform`}>
                              <stat.icon size={24} />
                           </div>
                           <div>
                              <p className="text-xs text-gray-400 font-bold uppercase">{stat.label}</p>
                              <h3 className="text-xl font-black text-gray-800">{stat.value}</h3>
                           </div>
                        </div>
                      ))}
                   </div>
                   {user.role === 'seller' && stats?.topProducts?.length > 0 && (
                     <div className="bg-white shadow-sm p-6 rounded-sm mt-4">
                        <h3 className="font-bold mb-4 uppercase text-sm text-gray-500">Most Bought Products</h3>
                        <div className="space-y-3">
                           {stats.topProducts.map((p, idx) => (
                             <div key={idx} className="flex justify-between items-center border-b pb-2">
                                <span className="text-sm font-medium">{p.name}</span>
                                <span className="text-xs font-bold bg-green-50 text-green-600 px-2 py-1 rounded">{p.qty} sold</span>
                             </div>
                           ))}
                        </div>
                     </div>
                   )}
                 </>
               )}

               {/* Products Tab */}
               {activeTab === 'products' && (
                  <div className="bg-white shadow-sm rounded-sm overflow-hidden">
                     <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <h2 className="text-lg font-bold">Manage Products</h2>
                        <div className="flex gap-4 w-full sm:w-auto">
                           <button onClick={() => setShowAddProduct(true)} className="bg-primary text-white px-4 py-2 rounded-sm text-sm font-bold flex items-center gap-2 shadow hover:shadow-lg transition-all">
                              <Plus size={18} /> Add Product
                           </button>
                        </div>
                     </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                           <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-wider">
                              <tr>
                                 <th className="px-6 py-4">Product</th>
                                 <th className="px-6 py-4">Category</th>
                                 <th className="px-6 py-4">Price</th>
                                 <th className="px-6 py-4">Stock</th>
                                 <th className="px-6 py-4">Actions</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-gray-100">
                              {fetchingData ? <tr><td colSpan="5" className="text-center py-8">Loading...</td></tr> : 
                               products.length === 0 ? <tr><td colSpan="5" className="text-center py-8">No products found. Add one!</td></tr> :
                               products.map(p => (
                                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                                   <td className="px-6 py-4 flex items-center gap-4">
                                      <div className="w-12 h-12 bg-gray-100 rounded-sm p-1">
                                         <Image src={p.image?.startsWith('/uploads/') ? `http://localhost:5001${p.image}` : (p.image || (p.images && p.images[0]) || '/placeholder.png')} alt="p" width={48} height={48} className="object-contain w-full h-full" unoptimized={true} />
                                      </div>
                                      <div>
                                         <p className="text-sm font-bold text-gray-800 line-clamp-1">{p.name}</p>
                                         <p className="text-xs text-gray-400">ID: {p._id.substring(0, 8)}</p>
                                      </div>
                                   </td>
                                   <td className="px-6 py-4"><span className="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full uppercase">{p.category}</span></td>
                                   <td className="px-6 py-4 font-bold text-sm">₹{formatPrice(p.price)}</td>
                                   <td className="px-6 py-4 flex items-center gap-3">
                                      <button onClick={() => handleUpdateQuantity(p._id, p.countInStock, -1)} className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center font-bold hover:bg-gray-300">-</button>
                                      <span className="text-sm font-bold w-4 text-center">{p.countInStock}</span>
                                      <button onClick={() => handleUpdateQuantity(p._id, p.countInStock, 1)} className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center font-bold hover:bg-gray-300">+</button>
                                   </td>
                                   <td className="px-6 py-4">
                                      <button onClick={() => handleDeleteProduct(p._id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                   </td>
                                </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
               )}

               {/* Orders Tab */}
               {activeTab === 'orders' && (
                  <div className="bg-white shadow-sm rounded-sm p-6">
                     <h2 className="text-lg font-bold mb-4">Customer Orders</h2>
                     <div className="space-y-4">
                        {fetchingData ? <p className="text-center py-4">Loading orders...</p> : 
                         orders.length === 0 ? <p className="text-center py-8 text-gray-500">No orders received yet.</p> :
                         orders.map(order => (
                           <div key={order._id} className="border border-gray-100 rounded-sm p-4">
                              <div className="flex justify-between border-b pb-2 mb-2 text-sm">
                                 <span className="font-bold text-primary">Order #{order._id.substring(0,8)}</span>
                                 <span className="text-gray-500">Buyer: {order.user?.name || 'Anonymous'}</span>
                              </div>
                              <div className="space-y-2">
                                 {order.orderItems.map((item, i) => (
                                    <div key={i} className="flex justify-between items-center text-sm">
                                       <div className="flex items-center gap-2">
                                          <img src={item.image} className="w-8 h-8 object-contain" />
                                          <span className="font-medium">{item.name}</span>
                                          <span className="text-xs text-gray-500">x{item.qty}</span>
                                       </div>
                                       <span className="font-bold">₹{formatPrice(item.price * item.qty)}</span>
                                    </div>
                                 ))}
                              </div>
                           </div>
                         ))
                        }
                     </div>
                  </div>
               )}

               {/* Reviews Tab */}
               {activeTab === 'reviews' && (
                  <div className="bg-white shadow-sm rounded-sm p-6">
                     <h2 className="text-lg font-bold mb-4">Customer Reviews</h2>
                     <div className="text-center py-10 text-gray-500">
                        Reviews feature is currently collecting data. Check back soon!
                     </div>
                  </div>
               )}

               {/* Sellers Tab (Admin Only) */}
               {activeTab === 'sellers' && user.role === 'admin' && (
                  <div className="bg-white shadow-sm rounded-sm overflow-hidden">
                     <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="text-lg font-bold">Manage Sellers</h2>
                        <span className="text-xs font-bold text-primary bg-primary/5 px-3 py-1 rounded-full uppercase">Approval Required</span>
                     </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                           <thead className="bg-gray-50 text-gray-400 text-[11px] font-bold uppercase tracking-wider">
                              <tr>
                                 <th className="px-6 py-4">Seller Name</th>
                                 <th className="px-6 py-4">Email</th>
                                 <th className="px-6 py-4">Status</th>
                                 <th className="px-6 py-4">Actions</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-gray-100">
                              {fetchingData ? <tr><td colSpan="4" className="text-center py-10">Loading...</td></tr> : 
                               sellers.length === 0 ? <tr><td colSpan="4" className="text-center py-10">No sellers</td></tr> :
                               sellers.map((seller) => (
                                 <tr key={seller._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-sm text-gray-800">{seller.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{seller.email}</td>
                                    <td className="px-6 py-4">
                                       {seller.isApproved ? (
                                          <span className="flex items-center gap-1 text-green-600 text-[10px] font-black rounded-full uppercase"><CheckCircle size={12} /> Approved</span>
                                       ) : (
                                          <span className="flex items-center gap-1 text-yellow-600 text-[10px] font-black rounded-full uppercase"><Clock size={12} /> Pending</span>
                                       )}
                                    </td>
                                    <td className="px-6 py-4">
                                       {!seller.isApproved && (
                                          <button onClick={() => handleApprove(seller._id, true)} className="bg-green-600 text-white px-3 py-1 rounded-sm text-[10px] font-black uppercase shadow-sm">Approve</button>
                                       )}
                                       {seller.isApproved && (
                                          <button onClick={() => handleApprove(seller._id, false)} className="text-red-500 hover:underline text-[10px] font-bold">Revoke</button>
                                       )}
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
