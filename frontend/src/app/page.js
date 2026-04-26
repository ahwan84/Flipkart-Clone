import CategoryMenu from "@/components/common/CategoryMenu";
import HeroCarousel from "@/components/home/HeroCarousel";
import ProductRow from "@/components/home/ProductRow";
import Image from "next/image";
import Link from "next/link";

const dummyProducts = [
  { _id: '1', name: 'iPhone 15 Pro Max', price: 129900, brand: 'Apple', image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?q=80&w=400' },
  { _id: '2', name: 'Samsung Galaxy S24 Ultra', price: 109900, brand: 'Samsung', image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=400' },
  { _id: '3', name: 'Sony WH-1000XM5', price: 29900, brand: 'Sony', image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=400' },
  { _id: '4', name: 'MacBook Air M3', price: 114900, brand: 'Apple', image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?q=80&w=400' },
  { _id: '5', name: 'Nike Air Max', price: 12900, brand: 'Nike', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400' },
  { _id: '6', name: 'Kindle Paperwhite', price: 13900, brand: 'Amazon', image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=400' },
];

const brandLogos = {
  'Apple': 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg',
  'Samsung': 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Samsung_logo_blue.png',
  'Sony': 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Sony_logo.svg',
  'Nike': 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg',
  'Dell': 'https://upload.wikimedia.org/wikipedia/commons/4/48/Dell_Logo.svg',
  'Logitech': 'https://upload.wikimedia.org/wikipedia/commons/1/17/Logitech_logo.svg'
};

async function getProductsByCategory(category, sort) {
  try {
    let url = `http://localhost:5001/api/products?`;
    if (category) url += `category=${category}&`;
    if (sort) url += `sort=${sort}`;
    
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return data.products;
  } catch (error) {
    return [];
  }
}

export default async function Home() {
  const allProductsRaw = await getProductsByCategory();
  
  // Only use dummies if the entire database is empty
  const useDummies = allProductsRaw.length === 0;
  
  const newestProducts = useDummies ? dummyProducts : await getProductsByCategory(null, '-createdAt');
  const electronicsProducts = useDummies ? dummyProducts : await getProductsByCategory('Electronics');
  const fashionProducts = useDummies ? dummyProducts : await getProductsByCategory('Fashion');
  const homeProducts = useDummies ? dummyProducts : await getProductsByCategory('Home');
  const allProducts = useDummies ? dummyProducts : allProductsRaw;

  return (
    <div className="bg-[#f1f3f6] pb-10">
      <CategoryMenu />
      
      <div className="shopee-container flex flex-col gap-3">
        <HeroCarousel />
        
        {/* Deal Section - Like Flipkart */}
        <div className="bg-white flex shadow-sm rounded-sm overflow-hidden">
           <div className="hidden md:flex flex-col items-center justify-between p-6 bg-blue-50 w-64 text-center">
              <div>
                 <h2 className="text-2xl font-semibold mb-2">Deals of the Day</h2>
                 <p className="text-gray-500 text-sm">Best discounts ever!</p>
              </div>
              <div className="text-6xl">🏷️</div>
              <Link href="/products" target="_blank" className="bg-primary text-white px-6 py-2 rounded-sm text-sm font-bold shadow hover:bg-blue-600 transition-colors">VIEW ALL</Link>
           </div>
           <div className="flex-1 overflow-hidden border-l border-gray-100">
              <ProductRow title="" products={allProducts} />
           </div>
        </div>
        
        {/* Ad Banners Section - Exact Photos Fix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
           <Link href="/products?category=Electronics" target="_blank" className="h-[220px] bg-white rounded-sm overflow-hidden relative group cursor-pointer shadow-sm">
              <Image src="/banners/laptop_banner.png" alt="Laptops" fill className="object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent text-white">
                 <h3 className="text-lg font-bold">Premium Laptops</h3>
                 <p className="text-xs">From ₹24,990</p>
              </div>
           </Link>
           <Link href="/products?category=Electronics" target="_blank" className="h-[220px] bg-white rounded-sm overflow-hidden relative group cursor-pointer shadow-sm">
              <Image src="/banners/acc_banner.png" alt="Accessories" fill className="object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent text-white">
                 <h3 className="text-lg font-bold">Tech Accessories</h3>
                 <p className="text-xs">Under ₹999</p>
              </div>
           </Link>
           <Link href="/products?category=Home" target="_blank" className="h-[220px] bg-white rounded-sm overflow-hidden relative group cursor-pointer shadow-sm">
              <Image src="/banners/home_banner.png" alt="Home Needs" fill className="object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent text-white">
                 <h3 className="text-lg font-bold">Home Needs</h3>
                 <p className="text-xs">Flat 50% Off</p>
              </div>
           </Link>
        </div>

        {/* Newly Added Section */}
        <ProductRow title="Newly Added" products={newestProducts.slice(0, 6)} />

        {/* Dynamic Category Rows */}
        <ProductRow title="Best in Electronics" products={electronicsProducts.slice(0, 6)} />
        <ProductRow title="Trending in Fashion" products={fashionProducts.slice(0, 6)} />
        <ProductRow title="Home & Appliances" products={homeProducts.slice(0, 6)} />
        
        {/* Brand Showcase Section */}
        <div className="bg-white p-6 shadow-sm rounded-sm">
           <h2 className="text-xl font-bold mb-6">Top Brands on ShopHub</h2>
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-8">
              {Object.entries(brandLogos).map(([brand, logo]) => (
                <Link 
                  href={`/products?keyword=${brand}`} 
                  key={brand} 
                  target="_blank"
                  className="flex flex-col items-center gap-2 group cursor-pointer"
                >
                   <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center overflow-hidden border border-gray-100 group-hover:border-primary group-hover:shadow-md transition-all p-4">
                      <Image 
                        src={logo} 
                        alt={brand} 
                        width={60} 
                        height={60} 
                        className="object-contain w-full h-full group-hover:scale-110 transition-transform" 
                        unoptimized={true}
                      />
                   </div>
                   <span className="text-sm font-medium group-hover:text-primary transition-colors">{brand}</span>
                </Link>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}
