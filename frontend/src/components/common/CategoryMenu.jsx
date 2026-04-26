"use client";
import Link from 'next/link';

const categories = [
  { name: 'Mobiles', icon: '📱', link: '/products?category=Electronics' },
  { name: 'Fashion', icon: '👔', link: '/products?category=Fashion' },
  { name: 'Electronics', icon: '💻', link: '/products?category=Electronics' },
  { name: 'Home', icon: '🏠', link: '/products?category=Home' },
  { name: 'Appliances', icon: '📺', link: '/products?category=Appliances' },
  { name: 'Flight Bookings', icon: '✈️', link: '#' },
  { name: 'Beauty & Toys', icon: '🧸', link: '#' },
  { name: 'Two Wheelers', icon: '🛵', link: '#' },
];

const CategoryMenu = () => {
  return (
    <div className="bg-white shadow-sm mb-4">
      <div className="shopee-container">
        <div className="flex items-center justify-between py-3 overflow-x-auto horizontal-scrollbar">
          {categories.map((cat) => (
            <Link 
              href={cat.link}
              key={cat.name} 
              target="_blank"
              className="flex flex-col items-center gap-1 min-w-[80px] cursor-pointer group py-1"
            >
              <div className="text-2xl transition-transform duration-300 group-hover:scale-110 drop-shadow-sm">{cat.icon}</div>
              <span className="text-sm font-semibold text-gray-700 whitespace-nowrap group-hover:text-primary transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryMenu;
