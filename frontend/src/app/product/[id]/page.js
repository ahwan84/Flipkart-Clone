"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { Star, ShoppingCart, Zap, Heart, Share2, ShieldCheck, RefreshCcw, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useAuth();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  const dummyProducts = [
    { _id: '1', name: 'iPhone 15 Pro Max', price: 129900, originalPrice: 159900, brand: 'Apple', images: ['https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=800'], highlights: ["A17 Pro chip", "Titanium design", "48MP Main camera"] },
    { _id: '2', name: 'Samsung Galaxy S24 Ultra', price: 109900, originalPrice: 129900, brand: 'Samsung', images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=800'], highlights: ["Galaxy AI", "S Pen included", "200MP Camera"] },
    { _id: '3', name: 'Sony WH-1000XM5', price: 29900, originalPrice: 34900, brand: 'Sony', images: ['https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=800'], highlights: ["Industry leading noise cancellation", "30-hour battery life", "Multipoint connection"] },
    { _id: '4', name: 'MacBook Air M3', price: 114900, originalPrice: 134900, brand: 'Apple', images: ['https://images.unsplash.com/photo-1541807084-5c52b6b3adef?q=80&w=800'], highlights: ["M3 Chip", "Liquid Retina display", "18 hours battery life"] },
    { _id: '5', name: 'Nike Air Max', price: 12900, originalPrice: 15900, brand: 'Nike', images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800'], highlights: ["Comfortable Air cushioning", "Durable rubber outsole", "Classic Nike design"] },
    { _id: '6', name: 'Kindle Paperwhite', price: 13900, originalPrice: 15900, brand: 'Amazon', images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800'], highlights: ["6.8” display", "Adjustable warm light", "Up to 10 weeks of battery life"] },
  ];

  React.useEffect(() => {
    setMounted(true);
    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:5001/api/products/${id}`);
        if (!res.ok) throw new Error('Not found');
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.warn("Backend not reachable, using matching fallback data");
        // Find matching dummy product by ID
        const fallback = dummyProducts.find(p => p._id === id) || {
          _id: id,
          name: "Premium Product",
          price: 49990,
          originalPrice: 59990,
          brand: "Generic",
          images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'],
          highlights: ["Quality assured", "Fast shipping"]
        };
        setProduct(fallback);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading product...</div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found.</div>;

  // Ensure arrays exist to prevent crashes
  const images = product.images?.length > 0 ? product.images : [product.image];
  const highlights = product.highlights || [
    "High quality product",
    "Best in category",
    "Fast delivery available",
    "7 Days Replacement Policy"
  ];

  const formatPrice = (price) => {
    return mounted ? price.toLocaleString('en-IN') : price.toString();
  };

  const isLiked = wishlist?.some(item => (typeof item === 'string' ? item === id : item._id === id));

  const handleAddToCart = () => {
    addToCart(product);
    toast.success('Item added to cart!');
    router.push('/cart');
  };

  const handleBuyNow = () => {
    addToCart(product);
    router.push('/checkout');
  };

  const getImageUrl = (url) => {
    if (!url) return url;
    const normalizedUrl = url.replace(/\\/g, '/');
    return normalizedUrl.startsWith('/uploads/') ? `http://localhost:5001${normalizedUrl}` : url;
  };

  return (
    <div className="bg-white">
      <div className="shopee-container py-6 flex flex-col md:flex-row gap-8">
        {/* Left: Gallery */}
        <div className="md:w-1/2 flex gap-4">
          <div className="flex flex-col gap-2">
            {images.map((img, i) => (
              <div 
                key={i} 
                className={`w-16 h-16 border p-1 cursor-pointer hover:border-primary transition-colors ${selectedImage === i ? 'border-primary border-2' : 'border-gray-200'}`}
                onMouseEnter={() => setSelectedImage(i)}
              >
                <Image src={getImageUrl(img)} alt="thumb" width={64} height={64} className="object-contain w-full h-full" unoptimized={true} />
              </div>
            ))}
          </div>
          <div className="flex-1 relative group">
            <div className="border border-gray-100 p-10 h-[500px] flex items-center justify-center relative">
               <Image src={getImageUrl(images[selectedImage])} alt="main" fill className="object-contain p-10" unoptimized={true} />
               <button 
                 onClick={() => toggleWishlist(id)}
                 className="absolute top-4 right-4 bg-white border border-gray-200 p-2 rounded-full shadow-sm hover:text-red-500 hover:scale-110 transition-transform z-10"
               >
                  <Heart size={20} className={isLiked ? "fill-red-500 text-red-500" : "text-gray-400"} />
               </button>
            </div>
            
            <div className="flex gap-2 mt-4">
               <button 
                onClick={handleAddToCart}
                className="flex-1 bg-[#ff9f00] text-white py-4 flex items-center justify-center gap-2 font-bold rounded-sm shadow hover:shadow-lg transition-all"
               >
                  <ShoppingCart size={20} fill="white" /> ADD TO CART
               </button>
               <button 
                onClick={handleBuyNow}
                className="flex-1 bg-[#fb641b] text-white py-4 flex items-center justify-center gap-2 font-bold rounded-sm shadow hover:shadow-lg transition-all"
               >
                  <Zap size={20} fill="white" /> BUY NOW
               </button>
            </div>
          </div>
        </div>

        {/* Right: Details */}
        <div className="md:w-1/2 flex flex-col pt-4">
           <h1 className="text-xl text-gray-800 mb-1">{product.name}</h1>
           <div className="flex items-center gap-3 mb-4">
              <span className="bg-green-600 text-white text-sm px-2 py-0.5 rounded-sm flex items-center gap-1 font-bold">
                 {product.rating || 0} <Star size={12} fill="white" />
              </span>
              <span className="text-gray-500 font-bold text-sm">{(product.numReviews || 0).toLocaleString()} Ratings & Reviews</span>
              <Image src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_62913a.png" alt="assured" width={77} height={21} />
           </div>

           <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl font-bold">₹{formatPrice(product.price)}</span>
              <span className="text-gray-500 line-through">₹{formatPrice(product.originalPrice || Math.round(product.price * 1.2))}</span>
              <span className="text-green-600 font-bold text-sm">
                 {Math.round(((product.originalPrice || product.price * 1.2) - product.price) / (product.originalPrice || product.price * 1.2) * 100)}% off
              </span>
           </div>

           <div className="mb-6">
              <h3 className="text-sm font-bold mb-2">Available offers</h3>
              <ul className="space-y-2">
                 <li className="text-sm flex items-start gap-2">
                    <span className="text-green-600 mt-1 flex-shrink-0">🏷️</span>
                    <span><span className="font-bold">Bank Offer</span> 10% instant discount on Axis Bank Credit Card <span className="text-primary font-bold">T&C</span></span>
                 </li>
                 <li className="text-sm flex items-start gap-2">
                    <span className="text-green-600 mt-1 flex-shrink-0">🏷️</span>
                    <span><span className="font-bold">Special Price</span> Get extra ₹{Math.round(product.price * 0.1)} off <span className="text-primary font-bold">T&C</span></span>
                 </li>
              </ul>
           </div>

           <div className="grid grid-cols-2 gap-y-4 py-6 border-y border-gray-100">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                 <Truck size={18} className="text-primary" /> <span>Free Delivery</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                 <ShieldCheck size={18} className="text-primary" /> <span>{product.brand} Warranty</span>
              </div>
           </div>

           <div className="mt-8">
              <h3 className="text-sm font-bold text-gray-400 uppercase mb-4">Highlights</h3>
              <ul className="list-disc list-inside space-y-2 text-sm">
                 {highlights.map((h, i) => <li key={i} className="text-gray-700">{h}</li>)}
              </ul>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
